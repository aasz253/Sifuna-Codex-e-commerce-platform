import React from 'react';
import Link from 'next/link';
import { Header, Cart, RecommendationWidget } from '../src/components';
import { ShoppingBag } from 'lucide-react';

const CartPage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <Cart showCheckoutButton={true} />
          </div>

          {/* Sidebar - Recommendations */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <RecommendationWidget 
                variant="compact"
                limit={3}
                title="You Might Also Like"
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CartPage;
