const express = require('express');
const { query } = require('./config/db');
const Redis = require('redis');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const productRoutes = require('./routes/products');
const { connectDB } = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Redis client
const redisClient = Redis.createClient({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
  password: process.env.REDIS_PASSWORD
});

redisClient.on('error', (err) => {
  console.error('Redis Client Error', err);
});

redisClient.on('connect', () => {
  console.log('Connected to Redis');
});

// Connect to database
connectDB();

// Routes
app.use('/api/products', productRoutes);

// Health check
app.get('/health', async (req, res) => {
  try {
    await redisClient.ping();
    res.json({ status: 'Product service is running' });
  } catch (error) {
    res.status(503).json({ error: 'Service unavailable' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Product service running on port ${PORT}`);
});

module.exports = app;