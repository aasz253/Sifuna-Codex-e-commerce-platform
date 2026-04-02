import React from 'react';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, selectIsInCart } from '../store/cartSlice';
import { ShoppingCart, Check } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const isInCart = useSelector(selectIsInCart(product.product_id));

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    dispatch(addToCart({
      product_id: product.product_id,
      name: product.name,
      price: parseFloat(product.price),
      image_url: product.image_url,
      quantity: 1,
    }));
    
    toast.success(`${product.name} added to cart!`);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  return (
    <Link href={`/products/${product.product_id}`}>
      <div className="card overflow-hidden cursor-pointer group">
        {/* Product Image */}
        <div className="relative aspect-square overflow-hidden bg-gray-100">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-200">
              <span className="text-gray-400 text-4xl">📦</span>
            </div>
          )}
          
          {/* Stock Badge */}
          {product.stock <= 5 && product.stock > 0 && (
            <span className="absolute top-2 left-2 bg-yellow-500 text-white text-xs px-2 py-1 rounded">
              Low Stock
            </span>
          )}
          {product.stock === 0 && (
            <span className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
              Out of Stock
            </span>
          )}
        </div>

        {/* Product Info */}
        <div className="p-4">
          {/* Category */}
          {product.category_name && (
            <span className="text-xs text-gray-500 uppercase tracking-wide">
              {product.category_name}
            </span>
          )}

          {/* Name */}
          <h3 className="mt-1 text-lg font-semibold text-gray-900 line-clamp-2 group-hover:text-primary-600 transition-colors">
            {product.name}
          </h3>

          {/* Description */}
          <p className="mt-1 text-sm text-gray-600 line-clamp-2">
            {product.description}
          </p>

          {/* Price and Action */}
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xl font-bold text-gray-900">
              {formatPrice(product.price)}
            </span>

            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0 || isInCart}
              className={`p-2 rounded-full transition-colors ${
                product.stock === 0
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : isInCart
                  ? 'bg-green-100 text-green-600'
                  : 'bg-primary-100 text-primary-600 hover:bg-primary-200'
              }`}
              title={isInCart ? 'In Cart' : 'Add to Cart'}
            >
              {isInCart ? (
                <Check className="w-5 h-5" />
              ) : (
                <ShoppingCart className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
