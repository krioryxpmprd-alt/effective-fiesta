import React, { useState } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { 
  Search, 
  ShoppingBag, 
  Upload,
  Palette,
  Package,
  Star,
  Heart,
  ArrowRight,
  CheckCircle,
  Gift
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/store?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/store');
    }
  };

  const featuredProducts = [
    {
      id: 1,
      name: "Custom Pet Portrait Necklace",
      price: "$34.99",
      originalPrice: "$39.99",
      image: "https://images.unsplash.com/photo-1616421500851-0a05beb23ea5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzF8MHwxfHNlYXJjaHwxfHxwZXQlMjBwb3J0cmFpdHxlbnwwfHx8fDE3NTUzMzIyOTh8MA&ixlib=rb-4.1.0&q=85",
      rating: 4.9,
      reviews: 127
    },
    {
      id: 2,
      name: "Personalized Phone Case",
      price: "$24.99",
      originalPrice: "$29.99",
      image: "https://images.unsplash.com/photo-1609992556706-14a7056ea745?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzF8MHwxfHNlYXJjaHwyfHxwZXQlMjBwb3J0cmFpdHxlbnwwfHx8fDE3NTUzMzIyOTh8MA&ixlib=rb-4.1.0&q=85",
      rating: 4.8,
      reviews: 89
    },
    {
      id: 3,
      name: "Custom Pet Portrait Shirt",
      price: "$22.99",
      originalPrice: "$27.99",
      image: "https://images.unsplash.com/photo-1602935236192-6079fcde06f5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzF8MHwxfHNlYXJjaHw0fHxwZXQlMjBwb3J0cmFpdHxlbnwwfHx8fDE3NTUzMzIyOTh8MA&ixlib=rb-4.1.0&q=85",
      rating: 4.7,
      reviews: 156
    }
  ];

  const testimonials = [
    {
      name: "Sarah M.",
      review: "The necklace with my dog's portrait is absolutely beautiful! The quality is amazing and it arrived quickly.",
      rating: 5,
      image: "https://images.unsplash.com/photo-1618667129290-bbe25b542679?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzV8MHwxfHNlYXJjaHwxfHxwZXQlMjBqZXdlbHJ5fGVufDB8fHx8MTc1NTMzMjI5MHww&ixlib=rb-4.1.0&q=85"
    },
    {
      name: "Mike D.",
      review: "Perfect gift for any pet lover! The engraving detail is incredible and the shipping was super fast.",
      rating: 5,
      image: "https://images.unsplash.com/photo-1674336763621-405decf614a3?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzV8MHwxfHNlYXJjaHwyfHxwZXQlMjBqZXdlbHJ5fGVufDB8fHx8MTc1NTMzMjI5MHww&ixlib=rb-4.1.0&q=85"
    },
    {
      name: "Emma L.",
      review: "I ordered a phone case with my cat's photo and I'm obsessed! It's exactly what I wanted.",
      rating: 5,
      image: "https://images.unsplash.com/photo-1634292483856-f91de36290cb?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzV8MHwxfHNlYXJjaHwzfHxwZXQlMjBqZXdlbHJ5fGVufDB8fHx8MTc1NTMzMjI5MHww&ixlib=rb-4.1.0&q=85"
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section with Orange Gradient */}
      <section className="relative bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 text-white overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="pawprints" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="5" cy="5" r="2" fill="white" opacity="0.3"/>
                <circle cx="15" cy="15" r="2" fill="white" opacity="0.3"/>
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#pawprints)"/>
          </svg>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Hero Content */}
            <div className="space-y-8">
              <div className="space-y-4">
                <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30">
                  ✨ Custom Pet Jewelry & Accessories
                </Badge>
                <h1 className="text-5xl md:text-6xl font-bold leading-tight">
                  All You Need Is A
                  <span className="block text-yellow-300">Friend</span>
                </h1>
                <p className="text-xl text-orange-100 max-w-lg">
                  Transform your beloved pet's photo into beautiful, custom jewelry, phone cases, and apparel. 
                  Each piece is lovingly crafted with premium materials.
                </p>
              </div>

              {/* Search Bar */}
              <form onSubmit={handleSearch} className="flex gap-3 max-w-md">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    type="text"
                    placeholder="Search for custom jewelry, cases..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-white/90 border-white/30 text-gray-900 placeholder-gray-500"
                  />
                </div>
                <Button type="submit" className="bg-white text-orange-600 hover:bg-orange-50">
                  Search
                </Button>
              </form>

              {/* CTA Buttons */}
              <div className="flex gap-4">
                <Button 
                  size="lg"
                  className="bg-white text-orange-600 hover:bg-orange-50 px-8"
                  onClick={() => navigate('/store')}
                >
                  <ShoppingBag className="w-5 h-5 mr-2" />
                  View All Products
                </Button>
                <Button 
                  variant="outline" 
                  size="lg"
                  className="border-white text-white hover:bg-white/10 px-8"
                  onClick={() => navigate('/store')}
                >
                  Start Customizing
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>

              {/* Stats */}
              <div className="flex gap-8 text-center lg:text-left">
                <div>
                  <div className="text-3xl font-bold">50K+</div>
                  <div className="text-orange-100">Happy Customers</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">4.9</div>
                  <div className="text-orange-100">⭐ Rating</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">99%</div>
                  <div className="text-orange-100">Satisfaction</div>
                </div>
              </div>
            </div>

            {/* Hero Image - Multiple Pets */}
            <div className="relative">
              <div className="relative z-10">
                <img
                  src="https://images.unsplash.com/photo-1618667129290-bbe25b542679?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzV8MHwxfHNlYXJjaHwxfHxwZXQlMjBqZXdlbHJ5fGVufDB8fHx8MTc1NTMzMjI5MHww&ixlib=rb-4.1.0&q=85"
                  alt="Happy pets with custom jewelry"
                  className="w-full h-96 object-cover rounded-2xl shadow-2xl"
                />
                
                {/* Floating Pendant Necklaces */}
                <div className="absolute -top-8 -left-8 animate-bounce">
                  <div className="w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center">
                    <Heart className="w-8 h-8 text-orange-500" />
                  </div>
                </div>
                <div className="absolute -top-4 -right-4 animate-pulse">
                  <div className="w-12 h-12 bg-yellow-300 rounded-full shadow-lg flex items-center justify-center">
                    <Star className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
                <div className="absolute -bottom-4 left-8 animate-bounce delay-300">
                  <div className="w-14 h-14 bg-orange-200 rounded-full shadow-lg flex items-center justify-center">
                    <Gift className="w-7 h-7 text-orange-700" />
                  </div>
                </div>
              </div>

              {/* Background Decoration */}
              <div className="absolute inset-0 bg-white/10 rounded-2xl transform rotate-3 -z-10"></div>
              <div className="absolute inset-0 bg-white/5 rounded-2xl transform -rotate-2 -z-20"></div>
            </div>
          </div>
        </div>

        {/* Wave Bottom */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" xmlns="http://www.w3.org/2000/svg">
            <path
              fill="white"
              d="M0,64L48,69.3C96,75,192,85,288,80C384,75,480,53,576,48C672,43,768,53,864,64C960,75,1056,85,1152,80C1248,75,1344,53,1392,42.7L1440,32L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"
            />
          </svg>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Creating your perfect custom pet jewelry is simple and fun! Follow these easy steps to get started.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              {
                step: "01",
                icon: <Upload className="w-8 h-8" />,
                title: "Upload Photo",
                description: "Upload your favorite high-quality photo of your pet. We accept all image formats."
              },
              {
                step: "02", 
                icon: <Palette className="w-8 h-8" />,
                title: "Choose Design",
                description: "Select your preferred jewelry style, material, and add custom text if desired."
              },
              {
                step: "03",
                icon: <Package className="w-8 h-8" />,
                title: "We Create Magic",
                description: "Our expert craftsmen create your custom piece with precision and love."
              },
              {
                step: "04",
                icon: <Gift className="w-8 h-8" />,
                title: "Receive & Enjoy",
                description: "Get your beautiful custom jewelry delivered to your door in premium packaging."
              }
            ].map((step, index) => (
              <Card key={index} className="relative group hover:shadow-lg transition-all duration-300">
                <CardContent className="p-8 text-center">
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <div className="w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {step.step}
                    </div>
                  </div>
                  
                  <div className="mb-4 text-orange-500 flex justify-center mt-4">
                    {step.icon}
                  </div>
                  
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {step.title}
                  </h3>
                  
                  <p className="text-gray-600">
                    {step.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Trending Products</h2>
            <p className="text-xl text-gray-600">
              Our most popular custom pet jewelry and accessories
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {featuredProducts.map((product) => (
              <Card key={product.id} className="group hover:shadow-xl transition-all duration-300 cursor-pointer">
                <div className="relative overflow-hidden rounded-t-lg">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <Badge className="absolute top-4 left-4 bg-red-500">
                    Save {((parseFloat(product.originalPrice.slice(1)) - parseFloat(product.price.slice(1))) / parseFloat(product.originalPrice.slice(1)) * 100).toFixed(0)}%
                  </Badge>
                </div>
                
                <CardContent className="p-6">
                  <div className="space-y-3">
                    <h3 className="text-xl font-semibold text-gray-900 group-hover:text-orange-600 transition-colors">
                      {product.name}
                    </h3>
                    
                    <div className="flex items-center space-x-1">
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
                      <span className="text-sm text-gray-600 ml-2">({product.reviews})</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="text-2xl font-bold text-orange-600">
                        {product.price}
                      </span>
                      <span className="text-lg text-gray-500 line-through">
                        {product.originalPrice}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center">
            <Button 
              size="lg"
              className="bg-orange-500 hover:bg-orange-600 text-white px-8"
              onClick={() => navigate('/store')}
            >
              View All Products
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="py-20 bg-orange-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">What Our Customers Say</h2>
            <p className="text-xl text-gray-600">
              Join thousands of happy pet parents who love their custom jewelry
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="bg-white hover:shadow-lg transition-shadow duration-300">
                <CardContent className="p-8">
                  <div className="flex items-center mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 text-yellow-500 fill-current" />
                    ))}
                  </div>
                  
                  <blockquote className="text-gray-600 mb-6 italic">
                    "{testimonial.review}"
                  </blockquote>
                  
                  <div className="flex items-center">
                    <img
                      src={testimonial.image}
                      alt={testimonial.name}
                      className="w-12 h-12 rounded-full object-cover mr-4"
                    />
                    <div>
                      <div className="font-semibold text-gray-900">{testimonial.name}</div>
                      <div className="text-sm text-gray-500">Verified Customer</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-orange-600 to-orange-700 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-6">
            Ready to Create Something Special?
          </h2>
          <p className="text-xl text-orange-100 mb-8 max-w-2xl mx-auto">
            Turn your pet's photo into a treasured keepsake that you'll love forever. 
            Start your custom order today!
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg"
              className="bg-white text-orange-600 hover:bg-orange-50 px-8"
              onClick={() => navigate('/store')}
            >
              <ShoppingBag className="w-5 h-5 mr-2" />
              Shop Now
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              className="border-white text-white hover:bg-white/10 px-8"
            >
              Contact Us
            </Button>
          </div>
        </div>
      </section>

      {/* Contact Info Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start">
              <div className="text-orange-500 mr-3">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <div className="font-semibold">Visit our house</div>
                <div className="text-gray-400">55 N Street</div>
              </div>
            </div>
            
            <div className="flex items-center justify-center md:justify-start">
              <div className="text-orange-500 mr-3">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                  <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                </svg>
              </div>
              <div>
                <div className="font-semibold">Clean pet</div>
                <div className="text-gray-400">Dogs or cats</div>
              </div>
            </div>
            
            <div className="flex items-center justify-center md:justify-start">
              <div className="text-orange-500 mr-3">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                </svg>
              </div>
              <div>
                <div className="font-semibold">Contact us</div>
                <div className="text-gray-400">55 N Street</div>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center">
            <p className="text-gray-400">
              © 2024 PetWear Studio. All rights reserved. Made with ❤️ for pet lovers.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;