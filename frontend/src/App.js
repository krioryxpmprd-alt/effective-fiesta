import React, { useState } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "./components/ui/toaster";
import Header from "./components/Header";
import LandingPage from "./pages/LandingPage";
import StorePage from "./pages/StorePage";
import ProductDetails from "./pages/ProductDetails";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import CheckoutSuccess from "./pages/CheckoutSuccess";
import WishlistPage from "./pages/WishlistPage";
import AdminPanel from "./pages/AdminPanel";

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [cartItemCount, setCartItemCount] = useState(0);

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  return (
    <div className="App">
      <BrowserRouter>
        <Header 
          onSearch={handleSearch} 
          cartItemCount={cartItemCount}
          setCartItemCount={setCartItemCount}
        />
        <Routes>
          {/* New Landing Page as Home */}
          <Route 
            path="/" 
            element={<LandingPage />} 
          />
          
          {/* Store Page (Previous HomePage) */}
          <Route 
            path="/store" 
            element={
              <StorePage 
                searchQuery={searchQuery} 
                cartItemCount={cartItemCount}
                setCartItemCount={setCartItemCount}
              />
            } 
          />
          
          <Route 
            path="/product/:id" 
            element={
              <ProductDetails 
                cartItemCount={cartItemCount}
                setCartItemCount={setCartItemCount}
              />
            } 
          />
          <Route 
            path="/cart" 
            element={
              <CartPage 
                cartItemCount={cartItemCount}
                setCartItemCount={setCartItemCount}
              />
            } 
          />
          <Route 
            path="/wishlist" 
            element={
              <WishlistPage 
                cartItemCount={cartItemCount}
                setCartItemCount={setCartItemCount}
              />
            } 
          />
          <Route 
            path="/checkout" 
            element={
              <CheckoutPage 
                cartItemCount={cartItemCount}
                setCartItemCount={setCartItemCount}
              />
            } 
          />
          <Route 
            path="/checkout/success" 
            element={
              <CheckoutSuccess 
                setCartItemCount={setCartItemCount}
              />
            } 
          />
          <Route 
            path="/checkout/cancel" 
            element={
              <CartPage 
                cartItemCount={cartItemCount}
                setCartItemCount={setCartItemCount}
              />
            } 
          />
          
          {/* Admin Panel */}
          <Route 
            path="/admin" 
            element={<AdminPanel />} 
          />
        </Routes>
        <Toaster />
      </BrowserRouter>
    </div>
  );
}

export default App;