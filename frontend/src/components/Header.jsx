import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { 
  Search, 
  ShoppingCart, 
  Menu, 
  X, 
  Heart,
  User,
  Home,
  Store
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { cartManager } from '../data/mock';
import { wishlistManager } from '../data/wishlist';

const Header = ({ onSearch, cartItemCount, setCartItemCount }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [wishlistCount, setWishlistCount] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Update cart count on component mount
    setCartItemCount(cartManager.getItemCount());
    // Update wishlist count
    setWishlistCount(wishlistManager.getItemCount());
    
    // Listen for wishlist changes
    const handleWishlistChange = () => {
      setWishlistCount(wishlistManager.getItemCount());
    };
    
    // Add event listener for wishlist updates
    window.addEventListener('wishlistUpdated', handleWishlistChange);
    
    return () => {
      window.removeEventListener('wishlistUpdated', handleWishlistChange);
    };
  }, [setCartItemCount]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(searchQuery);
    }
    // Navigate to store if not already there
    if (location.pathname !== '/store') {
      navigate(`/store?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const isHomePage = location.pathname === '/';

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-4">
            <div className="flex-shrink-0 cursor-pointer" onClick={() => navigate('/')}>
              <h1 className="text-2xl font-bold text-orange-500">
                PetWear Studio
              </h1>
            </div>

            {/* Navigation Links - Desktop */}
            <nav className="hidden md:flex space-x-6">
              <Button
                variant="ghost"
                onClick={() => navigate('/')}
                className={`${isHomePage ? 'text-orange-500 bg-orange-50' : 'text-gray-700 hover:text-orange-500'}`}
              >
                <Home className="w-4 h-4 mr-2" />
                Home
              </Button>
              <Button
                variant="ghost"
                onClick={() => navigate('/store')}
                className={`${!isHomePage && location.pathname === '/store' ? 'text-orange-500 bg-orange-50' : 'text-gray-700 hover:text-orange-500'}`}
              >
                <Store className="w-4 h-4 mr-2" />
                Store
              </Button>
            </nav>
          </div>

          {/* Search Bar - Desktop (only show on store page) */}
          {!isHomePage && (
            <div className="hidden md:flex flex-1 max-w-lg mx-8">
              <form onSubmit={handleSearch} className="w-full">
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="Search for pet jewelry, apparel..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Button
                    type="submit"
                    size="sm"
                    className="absolute right-1 top-1/2 transform -translate-y-1/2 bg-orange-500 hover:bg-orange-600 text-white px-3"
                  >
                    Search
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* Right Navigation */}
          <div className="flex items-center space-x-4">
            {/* Wishlist */}
            <Button 
              variant="ghost" 
              size="sm" 
              className="hidden sm:flex relative hover:text-orange-500"
              onClick={() => navigate('/wishlist')}
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <Badge className="absolute -top-1 -right-1 bg-orange-500 hover:bg-orange-600 text-white text-xs">
                  {wishlistCount}
                </Badge>
              )}
            </Button>

            {/* User Account */}
            <Button variant="ghost" size="sm" className="hidden sm:flex hover:text-orange-500">
              <User className="w-5 h-5" />
            </Button>

            {/* Shopping Cart */}
            <Button 
              variant="ghost" 
              size="sm" 
              className="relative hover:text-orange-500"
              onClick={() => navigate('/cart')}
            >
              <ShoppingCart className="w-5 h-5" />
              {cartItemCount > 0 && (
                <Badge className="absolute -top-1 -right-1 bg-orange-500 hover:bg-orange-600 text-white text-xs">
                  {cartItemCount}
                </Badge>
              )}
            </Button>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={toggleMenu}
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <div className="space-y-4">
              {/* Mobile Search (only on store page) */}
              {!isHomePage && (
                <form onSubmit={handleSearch} className="px-2">
                  <div className="relative">
                    <Input
                      type="text"
                      placeholder="Search products..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2"
                    />
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  </div>
                </form>
              )}

              {/* Mobile Navigation Links */}
              <div className="space-y-2 px-2">
                <Button 
                  variant="ghost" 
                  className="w-full justify-start" 
                  onClick={() => {
                    navigate('/');
                    setIsMenuOpen(false);
                  }}
                >
                  <Home className="w-4 h-4 mr-2" />
                  Home
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start" 
                  onClick={() => {
                    navigate('/store');
                    setIsMenuOpen(false);
                  }}
                >
                  <Store className="w-4 h-4 mr-2" />
                  Store
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start" 
                  onClick={() => {
                    navigate('/wishlist');
                    setIsMenuOpen(false);
                  }}
                >
                  <Heart className="w-4 h-4 mr-2" />
                  Wishlist ({wishlistCount})
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <User className="w-4 h-4 mr-2" />
                  Account
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;