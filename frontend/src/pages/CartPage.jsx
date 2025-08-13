import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  ArrowLeft,
  Tag
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cartManager } from '../data/mock';
import { useToast } from '../hooks/use-toast';

const CartPage = ({ cartItemCount, setCartItemCount }) => {
  const [cartItems, setCartItems] = useState([]);
  const [promoCode, setPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    setCartItems(cartManager.items);
  }, []);

  const updateQuantity = (cartId, newQuantity) => {
    const updatedItems = cartManager.updateQuantity(cartId, newQuantity);
    setCartItems([...updatedItems]);
    setCartItemCount(cartManager.getItemCount());
  };

  const removeItem = (cartId) => {
    const updatedItems = cartManager.removeItem(cartId);
    setCartItems([...updatedItems]);
    setCartItemCount(cartManager.getItemCount());
    toast({
      title: "Item removed",
      description: "Item has been removed from your cart.",
    });
  };

  const clearCart = () => {
    cartManager.clearCart();
    setCartItems([]);
    setCartItemCount(0);
    toast({
      title: "Cart cleared",
      description: "All items have been removed from your cart.",
    });
  };

  const applyPromoCode = () => {
    // Mock promo codes for demonstration
    const promoCodes = {
      'SAVE10': 10,
      'PETLOVE': 15,
      'FIRST20': 20
    };

    if (promoCodes[promoCode.toUpperCase()]) {
      setPromoDiscount(promoCodes[promoCode.toUpperCase()]);
      toast({
        title: "Promo code applied!",
        description: `You saved ${promoCodes[promoCode.toUpperCase()]}% on your order.`,
      });
    } else {
      toast({
        title: "Invalid promo code",
        description: "Please enter a valid promo code.",
        variant: "destructive"
      });
    }
  };

  const subtotal = cartManager.getTotal();
  const discountAmount = (subtotal * promoDiscount) / 100;
  const shipping = subtotal > 50 ? 0 : 9.99;
  const tax = (subtotal - discountAmount) * 0.08;
  const total = subtotal - discountAmount + shipping + tax;

  if (cartItems.length === 0) {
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
            <ShoppingBag className="mx-auto h-24 w-24 text-gray-300 mb-6" />
            <h2 className="text-2xl font-semibold text-gray-600 mb-4">
              Your cart is empty
            </h2>
            <p className="text-gray-500 mb-8">
              Looks like you haven't added any items to your cart yet.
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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
            Shopping Cart ({cartItems.length})
          </h1>
          
          <Button 
            variant="outline" 
            onClick={clearCart}
            className="text-red-600 hover:bg-red-50 hover:border-red-200"
          >
            Clear Cart
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <Card key={item.cartId} className="overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row gap-4">
                    {/* Product Image */}
                    <div className="w-full sm:w-24 h-48 sm:h-24 rounded-lg overflow-hidden bg-gray-100">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-lg">{item.name}</h3>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {item.customization?.size && (
                              <Badge variant="outline">Size: {item.customization.size}</Badge>
                            )}
                            {item.customization?.color && (
                              <Badge variant="outline">Color: {item.customization.color}</Badge>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeItem(item.cartId)}
                          className="text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>

                      {/* Customizations */}
                      {(item.customization?.text || item.customization?.uploadedImages?.length > 0) && (
                        <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                          <h4 className="text-sm font-medium text-gray-700">Customizations:</h4>
                          {item.customization.text && (
                            <div className="text-sm text-gray-600">
                              <span className="font-medium">Text:</span> "{item.customization.text}"
                            </div>
                          )}
                          {item.customization.font && item.customization.text && (
                            <div className="text-sm text-gray-600">
                              <span className="font-medium">Font:</span> {item.customization.font}
                            </div>
                          )}
                          {item.customization.uploadedImages && item.customization.uploadedImages.length > 0 && (
                            <div className="space-y-2">
                              <span className="text-sm font-medium text-gray-700">
                                Pet Photos ({item.customization.uploadedImages.length}):
                              </span>
                              <div className="flex gap-2 flex-wrap">
                                {item.customization.uploadedImages.map((image, index) => (
                                  <img 
                                    key={index}
                                    src={image} 
                                    alt={`Pet ${index + 1}`} 
                                    className="w-12 h-12 rounded object-cover"
                                  />
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Quantity and Price */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.cartId, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span className="px-3 py-1 border rounded text-center min-w-[50px]">
                            {item.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.cartId, item.quantity + 1)}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>

                        <div className="text-right">
                          <div className="text-lg font-bold text-[rgb(255,113,48)]">
                            ${(item.price * item.quantity).toFixed(2)}
                          </div>
                          <div className="text-sm text-gray-500">
                            ${item.price} each
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-20">
              <CardContent className="p-6 space-y-6">
                <h2 className="text-xl font-semibold">Order Summary</h2>

                {/* Promo Code */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Promo Code
                  </label>
                  <div className="flex space-x-2">
                    <Input
                      placeholder="Enter code"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                    />
                    <Button 
                      variant="outline" 
                      onClick={applyPromoCode}
                      className="hover:bg-[rgb(255,113,48)] hover:text-white"
                    >
                      <Tag className="w-4 h-4" />
                    </Button>
                  </div>
                  {promoDiscount > 0 && (
                    <p className="text-sm text-green-600">
                      Promo code applied: {promoDiscount}% off
                    </p>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-3 border-t pt-4">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  
                  {promoDiscount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount ({promoDiscount}%)</span>
                      <span>-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span>Tax</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  
                  {shipping > 0 && (
                    <p className="text-sm text-gray-600">
                      Free shipping on orders over $50
                    </p>
                  )}
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Total</span>
                    <span className="text-[rgb(255,113,48)]">${total.toFixed(2)}</span>
                  </div>
                </div>

                <Button 
                  size="lg" 
                  className="w-full bg-[rgb(255,113,48)] hover:bg-[rgb(235,93,28)] text-white"
                  onClick={() => navigate('/checkout')}
                >
                  Proceed to Checkout
                </Button>

                <div className="text-center">
                  <Button 
                    variant="link" 
                    onClick={() => navigate('/')}
                    className="text-[rgb(255,113,48)] hover:text-[rgb(235,93,28)]"
                  >
                    Continue Shopping
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;