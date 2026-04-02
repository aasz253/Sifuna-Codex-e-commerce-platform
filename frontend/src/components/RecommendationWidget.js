import React from 'react';
import Link from 'next/link';
import { useGetPopularRecommendationsQuery, useGetRecommendationsQuery } from '../services/api';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated, selectUser } from '../store/authSlice';
import { Sparkles, TrendingUp, Loader2 } from 'lucide-react';

const RecommendationWidget = ({ 
  userId = null, 
  limit = 4, 
  title = 'Recommended for You',
  variant = 'default' 
}) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);
  
  // Use personalized recommendations if user is authenticated, otherwise popular
  const effectiveUserId = userId || (isAuthenticated && user?.user_id);
  
  const { 
    data: personalizedData, 
    isLoading: isLoadingPersonalized,
    error: personalizedError 
  } = useGetRecommendationsQuery(
    { user_id: effectiveUserId, n_recommendations: limit },
    { skip: !effectiveUserId }
  );
  
  const { 
    data: popularData, 
    isLoading: isLoadingPopular,
    error: popularError 
  } = useGetPopularRecommendationsQuery(
    { n_recommendations: limit },
    { skip: !!effectiveUserId }
  );

  const recommendations = effectiveUserId 
    ? personalizedData?.recommendations 
    : popularData?.recommendations;
  
  const isLoading = effectiveUserId ? isLoadingPersonalized : isLoadingPopular;
  const error = effectiveUserId ? personalizedError : popularError;

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-center h-40">
          <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
        </div>
      </div>
    );
  }

  if (error || !recommendations || recommendations.length === 0) {
    return null;
  }

  if (variant === 'compact') {
    return (
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="flex items-center mb-3">
          {effectiveUserId ? (
            <Sparkles className="w-5 h-5 text-primary-600 mr-2" />
          ) : (
            <TrendingUp className="w-5 h-5 text-primary-600 mr-2" />
          )}
          <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
        </div>
        <div className="space-y-2">
          {recommendations.slice(0, 3).map((product) => (
            <Link
              key={product.product_id}
              href={`/products/${product.product_id}`}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="w-12 h-12 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xl">
                    📦
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {product.name}
                </p>
                <p className="text-sm text-primary-600">
                  {formatPrice(product.price)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  // Default grid variant
  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          {effectiveUserId ? (
            <Sparkles className="w-6 h-6 text-primary-600 mr-2" />
          ) : (
            <TrendingUp className="w-6 h-6 text-primary-600 mr-2" />
          )}
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        </div>
        <Link
          href="/products"
          className="text-sm text-primary-600 hover:text-primary-700"
        >
          View All
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {recommendations.map((product) => (
          <Link
            key={product.product_id}
            href={`/products/${product.product_id}`}
            className="group"
          >
            <div className="bg-gray-100 rounded-lg overflow-hidden aspect-square mb-2">
              {product.image_url ? (
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl">
                  📦
                </div>
              )}
            </div>
            <h3 className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-primary-600 transition-colors">
              {product.name}
            </h3>
            <p className="text-sm font-semibold text-primary-600 mt-1">
              {formatPrice(product.price)}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default RecommendationWidget;
