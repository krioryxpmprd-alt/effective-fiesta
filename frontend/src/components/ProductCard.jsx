import React, { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Star, ShoppingCart, Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { wishlistManager } from '../data/wishlist';
import { useToast } from '../hooks/use-toast';
import CustomizationModal from './CustomizationModal';

const ProductCard = ({ product, onAddToCart }) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isCustomizationOpen, setIsCustomizationOpen] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(wishlistManager.isInWishlist(product.id));

  const handleViewDetails = () => {
    navigate(`/product/${product.id}`);
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    // Open customization modal instead of directly adding to cart
    setIsCustomizationOpen(true);
  };

  const handleCustomizationAddToCart = (customizedProduct, quantity) => {
    // Add the customized product to cart
    for (let i = 0; i < quantity; i++) {
      onAddToCart(customizedProduct);
    }
  };

  const handleWishlistToggle = (e) => {
    e.stopPropagation();
    
    if (isInWishlist) {
      wishlistManager.removeItem(product.id);
      setIsInWishlist(false);
      toast({
        title: "Removed from wishlist",
        description: `${product.name} has been removed from your wishlist.`,
      });
    } else {
      wishlistManager.addItem(product);
      setIsInWishlist(true);
      toast({
        title: "Added to wishlist",
        description: `${product.name} has been added to your wishlist.`,
      });
    }
  };

  const discountPercentage = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <>
      <Card className="group cursor-pointer hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
        <div className="relative overflow-hidden rounded-t-lg">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
            onClick={handleViewDetails}
          />
          {discountPercentage > 0 && (
            <Badge className="absolute top-2 left-2 bg-red-500 hover:bg-red-600">
              -{discountPercentage}%
            </Badge>
          )}
          {!product.inStock && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <Badge variant="secondary">Out of Stock</Badge>
            </div>
          )}
          
          {/* Wishlist Button */}
          <Button
            variant="ghost"
            size="sm" 
            onClick={handleWishlistToggle}
            className={`absolute top-2 right-2 ${
              isInWishlist 
                ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                : 'bg-white/80 hover:bg-white text-gray-600 hover:text-red-600'
            }`}
          >
            <Heart className={`w-4 h-4 ${isInWishlist ? 'fill-current' : ''}`} />
          </Button>
        </div>
        
        <CardContent className="p-4">
          <div className="space-y-2">
            <h3 
              className="font-semibold text-lg line-clamp-2 hover:text-[rgb(255,113,48)] transition-colors cursor-pointer"
              onClick={handleViewDetails}
            >
              {product.name}
            </h3>
            
            <div className="flex items-center space-x-1">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(product.rating)
                        ? 'text-yellow-500 fill-current'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-600">({product.reviews})</span>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold text-[rgb(255,113,48)]">
                ${product.price}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-gray-500 line-through">
                  ${product.originalPrice}
                </span>
              )}
            </div>

            <div className="flex space-x-2 pt-2">
              <Button
                variant="outline"
                className="flex-1 hover:bg-[rgb(255,113,48)] hover:text-white hover:border-[rgb(255,113,48)] transition-colors"
                onClick={handleViewDetails}
              >
                View Details
              </Button>
              <Button
                className="flex-1 bg-[rgb(255,113,48)] hover:bg-[rgb(235,93,28)] text-white"
                onClick={handleAddToCart}
                disabled={!product.inStock}
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Customize
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Customization Modal */}
      <CustomizationModal
        isOpen={isCustomizationOpen}
        onClose={() => setIsCustomizationOpen(false)}
        product={product}
        onAddToCart={handleCustomizationAddToCart}
      />
    </>
  );
};

export default ProductCard;