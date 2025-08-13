import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { 
  Trash2, 
  ShoppingCart, 
  ArrowLeft,
  Heart
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { wishlistManager } from '../data/wishlist';
import { cartManager } from '../data/mock';
import { useToast } from '../hooks/use-toast';

const WishlistPage = ({ cartItemCount, setCartItemCount }) => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    setWishlistItems(wishlistManager.items);
  }, []);

  const removeFromWishlist = (productId) => {
    const updatedItems = wishlistManager.removeItem(productId);
    setWishlistItems([...updatedItems]);
    toast({
      title: "Removed from wishlist",
      description: "Item has been removed from your wishlist.",
    });
  };

  const moveToCart = (product) => {
    // For products that require customization, redirect to product details
    navigate(`/product/${product.id}`);
  };

  const clearWishlist = () => {
    wishlistManager.clearWishlist();
    setWishlistItems([]);
    toast({
      title: "Wishlist cleared",
      description: "All items have been removed from your wishlist.",
    });
  };

  if (wishlistItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/')}
            className="mb-6 hover:bg-gray-100"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Continue Shopping
          </Button>

          <div className="text-center py-16">
            <Heart className="mx-auto h-24 w-24 text-gray-300 mb-6" />
            <h2 className="text-2xl font-semibold text-gray-600 mb-4">
              Your wishlist is empty
            </h2>
            <p className="text-gray-500 mb-8">
              Save items you love for later by clicking the heart icon.
            </p>
            <Button 
              size="lg"
              className="bg-[rgb(255,113,48)] hover:bg-[rgb(235,93,28)] text-white"
              onClick={() => navigate('/')}
            >
              Start Shopping
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/')}
            className="hover:bg-gray-100"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Continue Shopping
          </Button>
          
          <h1 className="text-3xl font-bold text-gray-900">
            My Wishlist ({wishlistItems.length})
          </h1>
          
          <Button 
            variant="outline" 
            onClick={clearWishlist}
            className="text-red-600 hover:bg-red-50 hover:border-red-200"
          >
            Clear All
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistItems.map((item) => (
            <Card key={item.id} className="group hover:shadow-lg transition-shadow duration-300">
              <div className="relative overflow-hidden rounded-t-lg">
                <img
                  src={item.image || item.images?.[0]}
                  alt={item.name}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {item.originalPrice && (
                  <Badge className="absolute top-2 left-2 bg-red-500 hover:bg-red-600">
                    -{Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)}%
                  </Badge>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeFromWishlist(item.id)}
                  className="absolute top-2 right-2 bg-white/80 hover:bg-white text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              
              <CardContent className="p-4">
                <div className="space-y-3">
                  <h3 className="font-semibold text-lg line-clamp-2">
                    {item.name}
                  </h3>
                  
                  <div className="flex items-center space-x-2">
                    <span className="text-xl font-bold text-[rgb(255,113,48)]">
                      ${item.price}
                    </span>
                    {item.originalPrice && (
                      <span className="text-sm text-gray-500 line-through">
                        ${item.originalPrice}
                      </span>
                    )}
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      className="flex-1 hover:bg-[rgb(255,113,48)] hover:text-white hover:border-[rgb(255,113,48)] transition-colors"
                      onClick={() => navigate(`/product/${item.id}`)}
                    >
                      View Details
                    </Button>
                    <Button
                      className="flex-1 bg-[rgb(255,113,48)] hover:bg-[rgb(235,93,28)] text-white"
                      onClick={() => moveToCart(item)}
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Customize
                    </Button>
                  </div>

                  <p className="text-xs text-gray-500">
                    Added {new Date(item.addedAt).toLocaleDateString()}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WishlistPage;