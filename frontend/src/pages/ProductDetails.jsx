import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { 
  Star, 
  ShoppingCart, 
  Heart, 
  Share2, 
  Minus, 
  Plus, 
  Upload,
  ArrowLeft,
  Loader2
} from 'lucide-react';
import { fonts, cartManager } from '../data/mock';
import { useToast } from '../hooks/use-toast';
import { useProduct } from '../hooks/useProducts';
import { apiService } from '../services/api';

const ProductDetails = ({ cartItemCount, setCartItemCount }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  // Use API hook to fetch product
  const { product, loading, error } = useProduct(id);
  
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [customization, setCustomization] = useState({
    text: '',
    font: 'arial',
    uploadedImages: []
  });
  const [uploadingImage, setUploadingImage] = useState(false);

  // Update selections when product loads
  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0]);
      setSelectedColor(product.colors[0]);
    }
  }, [product]);

  const handleImageUpload = async (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;

    // Check if adding these files would exceed the quantity limit
    if (customization.uploadedImages.length + files.length > quantity) {
      toast({
        title: "Too many images",
        description: `You can only upload ${quantity} image(s) for this quantity.`,
        variant: "destructive"
      });
      return;
    }

    try {
      setUploadingImage(true);
      const uploadPromises = files.map(file => apiService.uploadFile(file));
      const uploadResponses = await Promise.all(uploadPromises);
      
      const newImages = uploadResponses.map(response => response.url);
      
      setCustomization(prev => ({
        ...prev,
        uploadedImages: [...prev.uploadedImages, ...newImages]
      }));
      
      toast({
        title: "Images uploaded successfully!",
        description: `${files.length} image(s) uploaded.`,
      });
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload failed",
        description: "Failed to upload images. Please try again.",
        variant: "destructive"
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const removeImage = (indexToRemove) => {
    setCustomization(prev => ({
      ...prev,
      uploadedImages: prev.uploadedImages.filter((_, index) => index !== indexToRemove)
    }));
  };

  const handleAddToCart = () => {
    if (!selectedSize || !selectedColor) {
      toast({
        title: "Please select options",
        description: "Please choose a size and color before adding to cart.",
        variant: "destructive"
      });
      return;
    }

    // Validate that user has uploaded required number of images
    // COMMENTED OUT: Temporarily disabled image requirement for testing
    /*
    if (customization.uploadedImages.length !== quantity) {
      toast({
        title: "Upload required pet photos",
        description: `Please upload exactly ${quantity} pet photo(s) before adding to cart.`,
        variant: "destructive"
      });
      return;
    }
    */

    const cartItem = {
      ...transformedProduct,
      customization: {
        size: selectedSize,
        color: selectedColor,
        text: customization.text || null,
        font: customization.font || null,
        uploadedImages: customization.uploadedImages
      }
    };

    for (let i = 0; i < quantity; i++) {
      cartManager.addItem(cartItem, cartItem.customization);
    }
    
    setCartItemCount(cartManager.getItemCount());
    toast({
      title: "Added to cart!",
      description: `${quantity} ${transformedProduct.name} added to your cart with customizations.`,
    });
  };

  // Transform product data to match expected format
  const transformedProduct = product ? {
    ...product,
    id: product.product_id,
    originalPrice: product.original_price,
    inStock: product.in_stock
  } : null;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-[rgb(255,113,48)] mx-auto mb-4" />
          <p>Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 text-6xl mb-4">⚠️</div>
          <h3 className="text-xl font-semibold text-gray-600 mb-2">Error loading product</h3>
          <p className="text-gray-500 mb-4">{error}</p>
          <Button onClick={() => navigate(-1)}>Go Back</Button>
        </div>
      </div>
    );
  }

  if (!transformedProduct) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-400 text-6xl mb-4">📦</div>
          <h3 className="text-xl font-semibold text-gray-600 mb-2">Product not found</h3>
          <p className="text-gray-500 mb-4">The product you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/')}>Go Home</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Button 
          variant="ghost" 
          onClick={() => navigate(-1)}
          className="mb-6 hover:bg-gray-100"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Products
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square bg-white rounded-lg overflow-hidden shadow-lg">
              <img
                src={transformedProduct.images[selectedImage]}
                alt={transformedProduct.name}
                className="w-full h-full object-cover"
              />
            </div>
            
            {transformedProduct.images.length > 1 && (
              <div className="flex space-x-2 overflow-x-auto">
                {transformedProduct.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                      selectedImage === index 
                        ? 'border-[rgb(255,113,48)]' 
                        : 'border-gray-200'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${transformedProduct.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {transformedProduct.name}
              </h1>
              
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.floor(transformedProduct.rating)
                          ? 'text-yellow-500 fill-current'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                  <span className="ml-2 text-sm text-gray-600">
                    {transformedProduct.rating} ({transformedProduct.reviews} reviews)
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-4 mb-6">
                <span className="text-3xl font-bold text-[rgb(255,113,48)]">
                  ${transformedProduct.price}
                </span>
                {transformedProduct.originalPrice && (
                  <span className="text-xl text-gray-500 line-through">
                    ${transformedProduct.originalPrice}
                  </span>
                )}
                {transformedProduct.originalPrice && (
                  <Badge className="bg-red-500 hover:bg-red-600">
                    Save ${(transformedProduct.originalPrice - transformedProduct.price).toFixed(2)}
                  </Badge>
                )}
              </div>

              <p className="text-gray-600 mb-6">
                {transformedProduct.description}
              </p>
            </div>

            {/* Product Options */}
            <div className="space-y-6">
              {/* Size Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Size
                </label>
                <div className="flex flex-wrap gap-2">
                  {transformedProduct.sizes.map((size) => (
                    <Button
                      key={size}
                      variant={selectedSize === size ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedSize(size)}
                      className={selectedSize === size 
                        ? 'bg-[rgb(255,113,48)] hover:bg-[rgb(235,93,28)]' 
                        : 'hover:border-[rgb(255,113,48)]'
                      }
                    >
                      {size}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Color Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Color
                </label>
                <div className="flex flex-wrap gap-2">
                  {transformedProduct.colors.map((color) => (
                    <Button
                      key={color}
                      variant={selectedColor === color ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedColor(color)}
                      className={selectedColor === color 
                        ? 'bg-[rgb(255,113,48)] hover:bg-[rgb(235,93,28)]' 
                        : 'hover:border-[rgb(255,113,48)]'
                      }
                    >
                      {color}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Customization Section */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Customize Your Product</h3>
                  
                  <div className="space-y-4">
                    {/* Image Upload */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Upload Pet Photos * (Required: {quantity} photo{quantity > 1 ? 's' : ''})
                      </label>
                      
                      {/* Display uploaded images */}
                      {customization.uploadedImages.length > 0 && (
                        <div className="grid grid-cols-3 gap-2 mb-4">
                          {customization.uploadedImages.map((image, index) => (
                            <div key={index} className="relative">
                              <img 
                                src={image} 
                                alt={`Pet ${index + 1}`} 
                                className="w-full h-20 object-cover rounded-lg"
                              />
                              <Button
                                variant="destructive"
                                size="sm"
                                className="absolute -top-2 -right-2 w-6 h-6 rounded-full p-0"
                                onClick={() => removeImage(index)}
                              >
                                <X className="w-3 h-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                        {uploadingImage ? (
                          <div className="space-y-2">
                            <Loader2 className="mx-auto h-12 w-12 text-[rgb(255,113,48)] animate-spin" />
                            <p className="text-sm text-gray-600">Uploading...</p>
                          </div>
                        ) : (
                          <div>
                            <Upload className="mx-auto h-12 w-12 text-gray-400 mb-2" />
                            <p className="text-sm text-gray-600 mb-2">
                              {customization.uploadedImages.length < quantity 
                                ? `Upload ${quantity - customization.uploadedImages.length} more pet photo${quantity - customization.uploadedImages.length > 1 ? 's' : ''}` 
                                : `All ${quantity} photos uploaded!`
                              }
                            </p>
                            {customization.uploadedImages.length < quantity && (
                              <>
                                <Input
                                  type="file"
                                  accept="image/*"
                                  multiple={quantity - customization.uploadedImages.length > 1}
                                  onChange={handleImageUpload}
                                  className="hidden"
                                  id="image-upload"
                                />
                                <label htmlFor="image-upload" className="inline-block">
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="cursor-pointer" 
                                    type="button"
                                    onClick={() => document.getElementById('image-upload').click()}
                                  >
                                    Choose Files
                                  </Button>
                                </label>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                      
                      {/* COMMENTED OUT: Temporarily disabled image requirement warning for testing */}
                      {/*
                      {customization.uploadedImages.length !== quantity && (
                        <p className="text-red-500 text-sm mt-2">
                          Please upload exactly {quantity} pet photo{quantity > 1 ? 's' : ''} to proceed
                        </p>
                      )}
                      */}
                    </div>

                    {/* Custom Text - Now Optional */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Custom Text (Optional)
                      </label>
                      <Textarea
                        placeholder="Enter your pet's name or custom message (optional)..."
                        value={customization.text}
                        onChange={(e) => setCustomization(prev => ({
                          ...prev,
                          text: e.target.value
                        }))}
                        className="resize-none"
                        rows={3}
                      />
                    </div>

                    {/* Font Selection - Now Optional */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Font Style (Optional)
                      </label>
                      <Select 
                        value={customization.font} 
                        onValueChange={(value) => setCustomization(prev => ({
                          ...prev,
                          font: value
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {fonts.map((font) => (
                            <SelectItem key={font.id} value={font.id}>
                              <span className={font.preview}>{font.name}</span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quantity */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantity
                </label>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const newQuantity = Math.max(1, quantity - 1);
                      setQuantity(newQuantity);
                      // If reducing quantity, remove excess images
                      if (newQuantity < customization.uploadedImages.length) {
                        setCustomization(prev => ({
                          ...prev,
                          uploadedImages: prev.uploadedImages.slice(0, newQuantity)
                        }));
                      }
                    }}
                    disabled={quantity <= 1}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="px-4 py-2 border rounded-md min-w-[60px] text-center">
                    {quantity}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  You'll need to upload {quantity} pet photo{quantity > 1 ? 's' : ''} for this quantity
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-4">
                <Button
                  size="lg"
                  className="flex-1 bg-[rgb(255,113,48)] hover:bg-[rgb(235,93,28)] text-white"
                  onClick={handleAddToCart}
                  disabled={!transformedProduct.inStock}
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Add to Cart - ${(transformedProduct.price * quantity).toFixed(2)}
                </Button>
                
                <Button variant="outline" size="lg">
                  <Heart className="w-5 h-5" />
                </Button>
                
                <Button variant="outline" size="lg">
                  <Share2 className="w-5 h-5" />
                </Button>
              </div>

              {!transformedProduct.inStock && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-600 font-medium">
                    This product is currently out of stock.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Product Details Tabs */}
        <div className="mt-16">
          <Tabs defaultValue="description" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="description">Description</TabsTrigger>
              <TabsTrigger value="features">Features</TabsTrigger>
              <TabsTrigger value="reviews">Reviews</TabsTrigger>
            </TabsList>
            
            <TabsContent value="description" className="mt-6">
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Product Description</h3>
                  <p className="text-gray-600 leading-relaxed">
                    {transformedProduct.description} This high-quality garment is perfect for pet lovers who want to 
                    showcase their furry friends in style. Made with premium materials and attention to detail, 
                    each piece is designed to be both comfortable and durable. The custom engraving options 
                    allow you to create a truly personalized item that celebrates your unique bond with your pet.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="features" className="mt-6">
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Product Features</h3>
                  <ul className="space-y-2">
                    {transformedProduct.features.map((feature, index) => (
                      <li key={index} className="flex items-center">
                        <div className="w-2 h-2 bg-[rgb(255,113,48)] rounded-full mr-3"></div>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="reviews" className="mt-6">
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Customer Reviews</h3>
                  <div className="space-y-4">
                    <div className="border-b pb-4">
                      <div className="flex items-center mb-2">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 text-yellow-500 fill-current" />
                          ))}
                        </div>
                        <span className="ml-2 font-medium">Sarah M.</span>
                        <span className="ml-2 text-sm text-gray-500">Verified Purchase</span>
                      </div>
                      <p className="text-gray-600">
                        "Amazing quality! The custom engraving of my dog's photo came out perfect. 
                        The shirt is comfortable and the print hasn't faded after multiple washes."
                      </p>
                    </div>
                    
                    <div className="border-b pb-4">
                      <div className="flex items-center mb-2">
                        <div className="flex">
                          {[...Array(4)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 text-yellow-500 fill-current" />
                          ))}
                          <Star className="w-4 h-4 text-gray-300" />
                        </div>
                        <span className="ml-2 font-medium">Mike D.</span>
                        <span className="ml-2 text-sm text-gray-500">Verified Purchase</span>
                      </div>
                      <p className="text-gray-600">
                        "Great product overall. The customization options are fantastic. 
                        Only minor issue was shipping took a bit longer than expected."
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;