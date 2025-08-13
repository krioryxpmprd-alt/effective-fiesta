import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import { Slider } from './ui/slider';
import { Badge } from './ui/badge';
import { X, Filter } from 'lucide-react';
import { useCategories } from '../hooks/useCategories';

const FilterSidebar = ({ 
  isOpen, 
  onClose, 
  filters, 
  onFiltersChange,
  className = "" 
}) => {
  const [localFilters, setLocalFilters] = useState(filters);
  const { categories, loading: categoriesLoading } = useCategories();

  const handleFilterChange = (key, value) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleCategoryToggle = (categoryId) => {
    const currentCategories = localFilters.categories || [];
    const newCategories = currentCategories.includes(categoryId)
      ? currentCategories.filter(id => id !== categoryId)
      : [...currentCategories, categoryId];
    handleFilterChange('categories', newCategories);
  };

  const handleSizeToggle = (size) => {
    const currentSizes = localFilters.sizes || [];
    const newSizes = currentSizes.includes(size)
      ? currentSizes.filter(s => s !== size)
      : [...currentSizes, size];
    handleFilterChange('sizes', newSizes);
  };

  const handleColorToggle = (color) => {
    const currentColors = localFilters.colors || [];
    const newColors = currentColors.includes(color)
      ? currentColors.filter(c => c !== color)
      : [...currentColors, color];
    handleFilterChange('colors', newColors);
  };

  const clearAllFilters = () => {
    const clearedFilters = {
      categories: [],
      priceRange: [0, 100],
      sizes: [],
      colors: [],
      inStock: false,
      rating: 0
    };
    setLocalFilters(clearedFilters);
    onFiltersChange(clearedFilters);
  };

  const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const colors = ['White', 'Black', 'Gray', 'Navy', 'Red', 'Blue', 'Green', 'Pink', 'Yellow', 'Brown'];

  const filterContent = (
    <div className="space-y-6">
      {/* Filter Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center">
          <Filter className="w-5 h-5 mr-2" />
          Filters
        </h3>
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" onClick={clearAllFilters}>
            Clear All
          </Button>
          {isOpen && (
            <Button variant="ghost" size="sm" onClick={onClose} className="md:hidden">
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Categories */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Categories</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {categoriesLoading ? (
            <div className="text-sm text-gray-500">Loading categories...</div>
          ) : (
            categories.filter(cat => cat.id !== 'all').map((category) => (
              <div key={category.id} className="flex items-center space-x-2">
                <Checkbox
                  id={category.id}
                  checked={(localFilters.categories || []).includes(category.id)}
                  onCheckedChange={() => handleCategoryToggle(category.id)}
                />
                <label htmlFor={category.id} className="text-sm cursor-pointer">
                  {category.name}
                </label>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Price Range */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Price Range</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Slider
              value={localFilters.priceRange || [0, 100]}
              onValueChange={(value) => handleFilterChange('priceRange', value)}
              max={100}
              min={0}
              step={5}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-gray-600">
              <span>${(localFilters.priceRange || [0, 100])[0]}</span>
              <span>${(localFilters.priceRange || [0, 100])[1]}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sizes */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Sizes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => (
              <Badge
                key={size}
                variant={(localFilters.sizes || []).includes(size) ? "default" : "outline"}
                className={`cursor-pointer ${
                  (localFilters.sizes || []).includes(size)
                    ? 'bg-[rgb(255,113,48)] hover:bg-[rgb(235,93,28)]'
                    : 'hover:bg-[rgb(255,113,48)] hover:text-white'
                }`}
                onClick={() => handleSizeToggle(size)}
              >
                {size}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Colors */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Colors</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => (
              <Badge
                key={color}
                variant={(localFilters.colors || []).includes(color) ? "default" : "outline"}
                className={`cursor-pointer ${
                  (localFilters.colors || []).includes(color)
                    ? 'bg-[rgb(255,113,48)] hover:bg-[rgb(235,93,28)]'
                    : 'hover:bg-[rgb(255,113,48)] hover:text-white'
                }`}
                onClick={() => handleColorToggle(color)}
              >
                {color}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Stock Status */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Availability</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="inStock"
              checked={localFilters.inStock || false}
              onCheckedChange={(checked) => handleFilterChange('inStock', checked)}
            />
            <label htmlFor="inStock" className="text-sm cursor-pointer">
              In Stock Only
            </label>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  if (isOpen) {
    return (
      <div className="fixed inset-0 z-50 md:relative md:inset-auto">
        {/* Mobile Overlay */}
        <div className="fixed inset-0 bg-black bg-opacity-50 md:hidden" onClick={onClose} />
        
        {/* Sidebar Content */}
        <div className="fixed left-0 top-0 h-full w-80 bg-white shadow-lg overflow-y-auto md:relative md:w-full md:shadow-none">
          <div className="p-6">
            {filterContent}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`hidden md:block ${className}`}>
      <div className="sticky top-20 space-y-6">
        {filterContent}
      </div>
    </div>
  );
};

export default FilterSidebar;