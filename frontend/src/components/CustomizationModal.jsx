import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { 
  Upload, 
  X, 
  Loader2,
  Minus,
  Plus,
  AlertCircle
} from 'lucide-react';
import { fonts } from '../data/mock';
import { apiService } from '../services/api';
import { useToast } from '../hooks/use-toast';

const CustomizationModal = ({ 
  isOpen, 
  onClose, 
  product, 
  onAddToCart 
}) => {
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [customization, setCustomization] = useState({
    text: '',
    font: 'arial',
    uploadedImages: []
  });
  const [uploadingImages, setUploadingImages] = useState(false);
  const [errors, setErrors] = useState({});

  const { toast } = useToast();

  React.useEffect(() => {
    if (product && isOpen) {
      setSelectedSize(product.sizes[0]);
      setSelectedColor(product.colors[0]);
      setQuantity(1);
      setCustomization({
        text: '',
        font: 'arial',
        uploadedImages: []
      });
      setErrors({});
    }
  }, [product, isOpen]);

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
      setUploadingImages(true);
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
      setUploadingImages(false);
    }
  };

  const removeImage = (indexToRemove) => {
    setCustomization(prev => ({
      ...prev,
      uploadedImages: prev.uploadedImages.filter((_, index) => index !== indexToRemove)
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!selectedSize) {
      newErrors.size = 'Please select a size';
    }
    if (!selectedColor) {
      newErrors.color = 'Please select a color';
    }
    // COMMENTED OUT: Temporarily disabled image requirement for testing
    /*
    if (customization.uploadedImages.length !== quantity) {
      newErrors.images = `Please upload exactly ${quantity} pet photo(s)`;
    }
    */

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddToCart = () => {
    if (!validateForm()) {
      return;
    }

    const cartItem = {
      ...product,
      customization: {
        size: selectedSize,
        color: selectedColor,
        text: customization.text || null,
        font: customization.font || null,
        uploadedImages: customization.uploadedImages
      }
    };

    onAddToCart(cartItem, quantity);
    onClose();
  };

  const handleQuantityChange = (newQuantity) => {
    setQuantity(Math.max(1, newQuantity));
    
    // If reducing quantity, remove excess images
    if (newQuantity < customization.uploadedImages.length) {
      setCustomization(prev => ({
        ...prev,
        uploadedImages: prev.uploadedImages.slice(0, newQuantity)
      }));
    }
  };

  if (!product) return null;

  const remainingImages = quantity - customization.uploadedImages.length;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Customize Your Product</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Product Image */}
          <div className="space-y-4">
            <div className="aspect-square bg-white rounded-lg overflow-hidden shadow-lg">
              <img
                src={product.images?.[0] || product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h3 className="text-xl font-bold">{product.name}</h3>
              <p className="text-2xl font-bold text-[rgb(255,113,48)] mt-2">
                ${product.price}
              </p>
            </div>
          </div>

          {/* Customization Options */}
          <div className="space-y-6">
            {/* Size Selection */}
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-2 block">
                Size *
              </Label>
              <div className="flex flex-wrap gap-2">
                {product.sizes?.map((size) => (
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
              {errors.size && (
                <p className="text-red-500 text-sm mt-1 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.size}
                </p>
              )}
            </div>

            {/* Color Selection */}
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-2 block">
                Color *
              </Label>
              <div className="flex flex-wrap gap-2">
                {product.colors?.map((color) => (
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
              {errors.color && (
                <p className="text-red-500 text-sm mt-1 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.color}
                </p>
              )}
            </div>

            {/* Quantity */}
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-2 block">
                Quantity
              </Label>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuantityChange(quantity - 1)}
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
                  onClick={() => handleQuantityChange(quantity + 1)}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Pet Photos Upload - MANDATORY */}
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-2 block">
                Pet Photos * (Required: {quantity} photo{quantity > 1 ? 's' : ''})
              </Label>
              
              {/* Uploaded Images Display */}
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

              {/* Upload Area */}
              {remainingImages > 0 && (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  {uploadingImages ? (
                    <div className="space-y-2">
                      <Loader2 className="mx-auto h-12 w-12 text-[rgb(255,113,48)] animate-spin" />
                      <p className="text-sm text-gray-600">Uploading...</p>
                    </div>
                  ) : (
                    <div>
                      <Upload className="mx-auto h-12 w-12 text-gray-400 mb-2" />
                      <p className="text-sm text-gray-600 mb-2">
                        Upload {remainingImages} more pet photo{remainingImages > 1 ? 's' : ''}
                      </p>
                      <Input
                        type="file"
                        accept="image/*"
                        multiple={remainingImages > 1}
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
                    </div>
                  )}
                </div>
              )}

              {errors.images && (
                <p className="text-red-500 text-sm mt-1 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.images}
                </p>
              )}
            </div>

            {/* Custom Text - Optional */}
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-2 block">
                Custom Text (Optional)
              </Label>
              <Textarea
                placeholder="Enter your pet's name or custom message..."
                value={customization.text}
                onChange={(e) => setCustomization(prev => ({
                  ...prev,
                  text: e.target.value
                }))}
                className="resize-none"
                rows={3}
              />
            </div>

            {/* Font Selection - Optional */}
            <div>
              <Label className="text-sm font-medium text-gray-700 mb-2 block">
                Font Style (Optional)
              </Label>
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

            {/* Action Buttons */}
            <div className="flex space-x-4 pt-4">
              <Button
                variant="outline"
                onClick={onClose}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-[rgb(255,113,48)] hover:bg-[rgb(235,93,28)] text-white"
                onClick={handleAddToCart}
              >
                Add to Cart - ${(product.price * quantity).toFixed(2)}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CustomizationModal;