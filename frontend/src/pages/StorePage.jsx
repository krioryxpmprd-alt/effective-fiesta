import React, { useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import HomePage from './HomePage';
import { Badge } from '../components/ui/badge';
import { Search, X } from 'lucide-react';

const StorePage = ({ searchQuery, cartItemCount, setCartItemCount }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // Get search query from URL parameters
  const urlSearchQuery = searchParams.get('search') || '';
  
  // Use URL search query if available, otherwise use prop
  const finalSearchQuery = urlSearchQuery || searchQuery || '';
  
  // Clear search function
  const clearSearch = () => {
    setSearchParams({});
    // Force navigation to clear search state
    navigate('/store', { replace: true });
  };
  
  return (
    <div>
      {/* Store Header */}
      <div className="bg-orange-500 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-2">Our Store</h1>
          <p className="text-xl text-orange-100">
            Browse our complete collection of custom pet jewelry, apparel, and accessories
          </p>
          
          {/* Search Results Status */}
          {finalSearchQuery && (
            <div className="mt-6 flex items-center gap-3">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2">
                <Search className="w-4 h-4" />
                <span className="text-sm">
                  Showing results for <strong>"{finalSearchQuery}"</strong>
                </span>
                <button 
                  onClick={clearSearch}
                  className="ml-2 text-white/80 hover:text-white transition-colors"
                  title="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Existing HomePage content as Store */}
      <HomePage 
        searchQuery={finalSearchQuery}
        cartItemCount={cartItemCount}
        setCartItemCount={setCartItemCount}
      />
    </div>
  );
};

export default StorePage;