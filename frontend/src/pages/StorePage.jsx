import React from 'react';
import HomePage from './HomePage';

const StorePage = ({ searchQuery, cartItemCount, setCartItemCount }) => {
  return (
    <div>
      {/* Store Header */}
      <div className="bg-orange-500 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-2">Our Store</h1>
          <p className="text-xl text-orange-100">
            Browse our complete collection of custom pet jewelry, apparel, and accessories
          </p>
        </div>
      </div>
      
      {/* Existing HomePage content as Store */}
      <HomePage 
        searchQuery={searchQuery}
        cartItemCount={cartItemCount}
        setCartItemCount={setCartItemCount}
      />
    </div>
  );
};

export default StorePage;