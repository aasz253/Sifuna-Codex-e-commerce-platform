const express = require('express');
const { query } = require('../config/db');
const Redis = require('redis');
const Joi = require('joi');

const router = express.Router();

// Redis client
const redisClient = Redis.createClient({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
  password: process.env.REDIS_PASSWORD
});

// Validation schemas
const productSchema = Joi.object({
  name: Joi.string().min(3).required(),
  description: Joi.string().min(10).required(),
  price: Joi.number().positive().required(),
  stock: Joi.number().integer().min(0).required(),
  category: Joi.string().required(),
  image_url: Joi.string().uri().optional()
});

const updateSchema = Joi.object({
  name: Joi.string().min(3).optional(),
  description: Joi.string().min(10).optional(),
  price: Joi.number().positive().optional(),
  stock: Joi.number().integer().min(0).optional(),
  category: Joi.string().optional(),
  image_url: Joi.string().uri().optional()
});

// Get all products with pagination and filtering
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 20, category, search } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let baseQuery = `
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category = c.category_id
      WHERE p.is_active = true
    `;

    const params = [];
    let queryCount = 0;

    if (category) {
      queryCount++;
      baseQuery += ` AND c.name = $${queryCount + 1}`;
      params.push(category);
    }

    if (search) {
      queryCount++;
      baseQuery += ` AND (p.name ILIKE $${queryCount + 1} OR p.description ILIKE $${queryCount + 1})`;
      params.push(`%${search}%`);
    }

    // Get total count
    const countResult = await query(`SELECT COUNT(*) as total FROM (${baseQuery}) as subquery`, params);
    const total = countResult.rows[0].total;

    // Get products
    baseQuery += ` ORDER BY p.created_at DESC LIMIT $${queryCount + 2} OFFSET $${queryCount + 3}`;
    params.push(parseInt(limit), offset);

    const productsResult = await query(baseQuery, params);

    res.json({
      products: productsResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Get product by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check cache first
    const cachedProduct = await redisClient.get(`product:${id}`);
    if (cachedProduct) {
      return res.json(JSON.parse(cachedProduct));
    }

    const result = await query(
      `
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category = c.category_id
      WHERE p.product_id = $1 AND p.is_active = true
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const product = result.rows[0];

    // Cache the product for 1 hour
    await redisClient.setex(`product:${id}`, 3600, JSON.stringify(product));

    res.json({ product });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// Create new product (admin only)
router.post('/', async (req, res) => {
  try {
    const { error, value } = productSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { name, description, price, stock, category, image_url } = value;

    // Get category ID
    const categoryResult = await query(
      'SELECT category_id FROM categories WHERE name = $1',
      [category]
    );

    if (categoryResult.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid category' });
    }

    const categoryId = categoryResult.rows[0].category_id;

    // Insert product
    const result = await query(
      `
      INSERT INTO products (name, description, price, stock, category, image_url, is_active)
      VALUES ($1, $2, $3, $4, $5, $6, true)
      RETURNING *
      `,
      [name, description, price, stock, categoryId, image_url]
    );

    res.status(201).json({ product: result.rows[0] });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// Update product (admin only)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { error, value } = updateSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    // Check if product exists
    const existingResult = await query(
      'SELECT * FROM products WHERE product_id = $1 AND is_active = true',
      [id]
    );

    if (existingResult.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    let updateFields = [];
    let updateValues = [];
    let paramIndex = 1;

    for (const [key, value] of Object.entries(value)) {
      updateFields.push(`${key} = $${paramIndex++}`);
      updateValues.push(value);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updateValues.push(id);

    const updateQuery = `
      UPDATE products
      SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE product_id = $${paramIndex}
      RETURNING *
    `;

    const result = await query(updateQuery, updateValues);

    // Invalidate cache
    await redisClient.del(`product:${id}`);

    res.json({ product: result.rows[0] });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// Delete product (admin only) - Soft delete
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if product exists
    const existingResult = await query(
      'SELECT * FROM products WHERE product_id = $1 AND is_active = true',
      [id]
    );

    if (existingResult.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Soft delete
    await query(
      'UPDATE products SET is_active = false WHERE product_id = $1',
      [id]
    );

    // Invalidate cache
    await redisClient.del(`product:${id}`);

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

module.exports = router;