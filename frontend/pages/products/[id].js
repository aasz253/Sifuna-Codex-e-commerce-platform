import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from 'react-redux';
import { useGetProductQuery, useTrackBehaviorMutation } from '../../src/services/api';
import { addToCart, selectIsInCart } from '../../src/store/cartSlice';
import { selectIsAuthenticated, selectUser } from '../../src/store/authSlice';
import { 
  Header, 
  Navigation, 
  RecommendationWidget, 
  Loading, 
  Error,
  ProductListSkeleton 
} from '../../src/components';
import { ShoppingCart, Check, Minus, Plus, Heart, Share2, Truck, Shield, RotateCcw } from 'lucide-react';
import { toast } from 'react-hot-toast';

const ProductDetailPage = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { id } = router.query;
  
  const [quantity, setQuantity] = useState(1);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);
  
  const { data, isLoading, error, refetch } = useGetProductQuery(id, { skip: !id });
  const [trackBehavior] = useTrackBehaviorMutation();
  
  const product = data?.product;
  const isInCart = useSelector(selectIsInCart(parseInt(id)));

  // Track product view
  React.useEffect(() => {
    if (product && isAuthenticated && user?.user_id) {
      trackBehavior({
        user_id: user.user_id,
        product_id: product.product_id,
        action_type: 'view',
      });
    }
  }, [product, isAuthenticated, user, trackBehavior]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(price);
  };

  const handleAddToCart = () => {
    if (!product) return;
    
    dispatch(addToCart({
      product_id: product.product_id,
      name: product.name,
      price: parseFloat(product.price),
      image_url: product.image_url,
      quantity,
    }));
    
    toast.success(`${quantity} ${quantity === 1 ? 'item' : 'items'} added to cart!`);
    
    // Track purchase intent
    if (isAuthenticated && user?.user_id) {
      trackBehavior({
        user_id: user.user_id,
        product_id: product.product_id,
        action_type: 'click',
      });
    }
  };

  const handleQuantityChange = (delta) => {
    const newQuantity = quantity + delta;
    if (newQuantity >= 1 && newQuantity <= (product?.stock || 10)) {
      setQuantity(newQuantity);
    }
  };

  if (!id) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <Loading fullScreen text="Loading..." />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <Loading fullScreen text="Loading product..." />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <Error 
          title="Product Not Found"
          message="The product you're looking for doesn't exist or has been removed."
          onRetry={refetch}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <Navigation variant="breadcrumb" />
        
        {/* Product Details */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6 lg:p-8">
            {/* Product Image */}
            <div className="space-y-4">
              <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-8xl">
                    📦
                  </div>
                )}
              </div>
            </div>

            {/* Product Info */}
            <div className="space-y-6">
              {/* Category */}
              {product.category_name && (
                <span className="text-sm text-primary-600 font-medium uppercase tracking-wide">
                  {product.category_name}
                </span>
              )}

              {/* Name */}
              <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>

              {/* Price */}
              <div className="text-3xl font-bold text-primary-600">
                {formatPrice(product.price)}
              </div>

              {/* Description */}
              <div className="prose prose-gray">
                <p className="text-gray-600">{product.description}</p>
              </div>

              {/* Stock Status */}
              <div className="flex items-center gap-2">
                {product.stock > 10 ? (
                  <span className="text-green-600 font-medium">✓ In Stock</span>
                ) : product.stock > 0 ? (
                  <span className="text-yellow-600 font-medium">⚠ Only {product.stock} left</span>
                ) : (
                  <span className="text-red-600 font-medium">✗ Out of Stock</span>
                )}
              </div>

              {/* Quantity Selector */}
              {product.stock > 0 && (
                <div className="flex items-center gap-4">
                  <span className="text-gray-700">Quantity:</span>
                  <div className="flex items-center border border-gray-300 rounded-lg">
                    <button
                      onClick={() => handleQuantityChange(-1)}
                      disabled={quantity <= 1}
                      className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Minus className="w-5 h-5" />
                    </button>
                    <span className="w-12 text-center font-medium">{quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(1)}
                      disabled={quantity >= product.stock}
                      className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                  className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold transition-colors ${
                    product.stock === 0
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : isInCart
                      ? 'bg-green-600 text-white hover:bg-green-700'
                      : 'bg-primary-600 text-white hover:bg-primary-700'
                  }`}
                >
                  {isInCart ? (
                    <>
                      <Check className="w-5 h-5" />
                      Added to Cart
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-5 h-5" />
                      Add to Cart
                    </>
                  )}
                </button>
                
                <button className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Heart className="w-6 h-6 text-gray-600" />
                </button>
                
                <button className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Share2 className="w-6 h-6 text-gray-600" />
                </button>
              </div>

              {/* Features */}
              <div className="border-t border-gray-200 pt-6 space-y-4">
                <div className="flex items-center gap-3 text-gray-600">
                  <Truck className="w-5 h-5 text-primary-600" />
                  <span>Free shipping on orders over $50</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600">
                  <Shield className="w-5 h-5 text-primary-600" />
                  <span>Secure payment guaranteed</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600">
                  <RotateCcw className="w-5 h-5 text-primary-600" />
                  <span>30-day return policy</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div className="mt-12">
          <RecommendationWidget 
            userId={user?.user_id}
            limit={4}
            title="You May Also Like"
          />
        </div>
      </main>
    </div>
  );
};

export default ProductDetailPage;
