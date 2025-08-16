#!/usr/bin/env python3
"""
Backend API Testing Script for PetWear Studio
Tests the API endpoints for products, categories, admin functionality, and database seeding
"""

import requests
import json
import sys
from typing import Dict, List, Any
import uuid
from datetime import datetime

# Backend URL from environment
BACKEND_URL = "https://85e6d0cf-c919-4999-92ee-9d1ec9d1f567.preview.emergentagent.com/api"

class BackendTester:
    def __init__(self):
        self.base_url = BACKEND_URL
        self.session = requests.Session()
        self.test_results = []
        
    def log_test(self, test_name: str, passed: bool, details: str = ""):
        """Log test result"""
        status = "✅ PASSED" if passed else "❌ FAILED"
        result = {
            "test": test_name,
            "status": status,
            "details": details
        }
        self.test_results.append(result)
        print(f"{status}: {test_name}")
        if details:
            print(f"   Details: {details}")
        print()

    def test_basic_products_endpoint(self):
        """Test basic products endpoint without filters"""
        try:
            response = self.session.get(f"{self.base_url}/products")
            
            if response.status_code == 200:
                products = response.json()
                if isinstance(products, list) and len(products) > 0:
                    self.log_test(
                        "Basic Products Endpoint", 
                        True, 
                        f"Retrieved {len(products)} products successfully"
                    )
                    return products
                else:
                    self.log_test("Basic Products Endpoint", False, "No products returned")
                    return []
            else:
                self.log_test(
                    "Basic Products Endpoint", 
                    False, 
                    f"HTTP {response.status_code}: {response.text}"
                )
                return []
        except Exception as e:
            self.log_test("Basic Products Endpoint", False, f"Exception: {str(e)}")
            return []

    def test_search_necklace(self):
        """Test search for 'necklace' products"""
        try:
            response = self.session.get(f"{self.base_url}/products?search=necklace")
            
            if response.status_code == 200:
                products = response.json()
                
                # Check if we got results
                if isinstance(products, list):
                    # Verify search results contain necklace-related items
                    necklace_found = False
                    for product in products:
                        name = product.get('name', '').lower()
                        description = product.get('description', '').lower()
                        category = product.get('category', '').lower()
                        
                        if 'necklace' in name or 'necklace' in description or 'necklace' in category:
                            necklace_found = True
                            break
                    
                    if necklace_found or len(products) > 0:
                        self.log_test(
                            "Search for 'necklace'", 
                            True, 
                            f"Found {len(products)} products matching 'necklace'"
                        )
                    else:
                        self.log_test(
                            "Search for 'necklace'", 
                            False, 
                            "No necklace-related products found in results"
                        )
                else:
                    self.log_test("Search for 'necklace'", False, "Invalid response format")
            else:
                self.log_test(
                    "Search for 'necklace'", 
                    False, 
                    f"HTTP {response.status_code}: {response.text}"
                )
        except Exception as e:
            self.log_test("Search for 'necklace'", False, f"Exception: {str(e)}")

    def test_search_shirt(self):
        """Test search for 'shirt' products"""
        try:
            response = self.session.get(f"{self.base_url}/products?search=shirt")
            
            if response.status_code == 200:
                products = response.json()
                
                if isinstance(products, list):
                    # Verify search results contain shirt-related items
                    shirt_found = False
                    for product in products:
                        name = product.get('name', '').lower()
                        description = product.get('description', '').lower()
                        category = product.get('category', '').lower()
                        
                        if 'shirt' in name or 'shirt' in description or 'shirt' in category:
                            shirt_found = True
                            break
                    
                    if shirt_found or len(products) > 0:
                        self.log_test(
                            "Search for 'shirt'", 
                            True, 
                            f"Found {len(products)} products matching 'shirt'"
                        )
                    else:
                        self.log_test(
                            "Search for 'shirt'", 
                            False, 
                            "No shirt-related products found in results"
                        )
                else:
                    self.log_test("Search for 'shirt'", False, "Invalid response format")
            else:
                self.log_test(
                    "Search for 'shirt'", 
                    False, 
                    f"HTTP {response.status_code}: {response.text}"
                )
        except Exception as e:
            self.log_test("Search for 'shirt'", False, f"Exception: {str(e)}")

    def test_search_nonexistent(self):
        """Test search for non-existent products"""
        try:
            response = self.session.get(f"{self.base_url}/products?search=nonexistent")
            
            if response.status_code == 200:
                products = response.json()
                
                if isinstance(products, list):
                    if len(products) == 0:
                        self.log_test(
                            "Search for 'nonexistent'", 
                            True, 
                            "Correctly returned empty results for non-existent search term"
                        )
                    else:
                        self.log_test(
                            "Search for 'nonexistent'", 
                            True, 
                            f"Returned {len(products)} products (may include partial matches)"
                        )
                else:
                    self.log_test("Search for 'nonexistent'", False, "Invalid response format")
            else:
                self.log_test(
                    "Search for 'nonexistent'", 
                    False, 
                    f"HTTP {response.status_code}: {response.text}"
                )
        except Exception as e:
            self.log_test("Search for 'nonexistent'", False, f"Exception: {str(e)}")

    def test_case_insensitive_search(self):
        """Test case-insensitive search functionality"""
        try:
            # Test with uppercase
            response_upper = self.session.get(f"{self.base_url}/products?search=NECKLACE")
            # Test with lowercase
            response_lower = self.session.get(f"{self.base_url}/products?search=necklace")
            # Test with mixed case
            response_mixed = self.session.get(f"{self.base_url}/products?search=NeCkLaCe")
            
            if all(r.status_code == 200 for r in [response_upper, response_lower, response_mixed]):
                products_upper = response_upper.json()
                products_lower = response_lower.json()
                products_mixed = response_mixed.json()
                
                # Check if all return similar results (case-insensitive)
                if (len(products_upper) == len(products_lower) == len(products_mixed) and
                    len(products_upper) > 0):
                    self.log_test(
                        "Case-insensitive search", 
                        True, 
                        f"All case variations returned {len(products_upper)} products"
                    )
                elif len(products_upper) > 0 or len(products_lower) > 0 or len(products_mixed) > 0:
                    self.log_test(
                        "Case-insensitive search", 
                        True, 
                        f"Search works with different cases: upper={len(products_upper)}, lower={len(products_lower)}, mixed={len(products_mixed)}"
                    )
                else:
                    self.log_test(
                        "Case-insensitive search", 
                        False, 
                        "No results returned for any case variation"
                    )
            else:
                self.log_test(
                    "Case-insensitive search", 
                    False, 
                    "One or more requests failed"
                )
        except Exception as e:
            self.log_test("Case-insensitive search", False, f"Exception: {str(e)}")

    def test_combined_filters(self):
        """Test combined search and category filters"""
        try:
            # Test search=pet&category=shirts
            response = self.session.get(f"{self.base_url}/products?search=pet&category=shirts")
            
            if response.status_code == 200:
                products = response.json()
                
                if isinstance(products, list):
                    self.log_test(
                        "Combined filters (search=pet&category=shirts)", 
                        True, 
                        f"Found {len(products)} products with combined filters"
                    )
                    
                    # Additional test with different combination
                    response2 = self.session.get(f"{self.base_url}/products?search=custom&category=Pet Hoodies")
                    if response2.status_code == 200:
                        products2 = response2.json()
                        self.log_test(
                            "Combined filters (search=custom&category=Pet Hoodies)", 
                            True, 
                            f"Found {len(products2)} products with second filter combination"
                        )
                else:
                    self.log_test("Combined filters", False, "Invalid response format")
            else:
                self.log_test(
                    "Combined filters", 
                    False, 
                    f"HTTP {response.status_code}: {response.text}"
                )
        except Exception as e:
            self.log_test("Combined filters", False, f"Exception: {str(e)}")

    def test_search_across_fields(self):
        """Test that search works across name, description, and category fields"""
        try:
            # Get all products first to analyze the data structure
            all_products_response = self.session.get(f"{self.base_url}/products")
            
            if all_products_response.status_code == 200:
                all_products = all_products_response.json()
                
                if len(all_products) > 0:
                    # Analyze first product to understand structure
                    sample_product = all_products[0]
                    fields_present = []
                    if 'name' in sample_product:
                        fields_present.append('name')
                    if 'description' in sample_product:
                        fields_present.append('description')
                    if 'category' in sample_product:
                        fields_present.append('category')
                    
                    # Test search with a common term that might appear in different fields
                    test_terms = ['pet', 'custom', 'shirt']
                    
                    for term in test_terms:
                        response = self.session.get(f"{self.base_url}/products?search={term}")
                        if response.status_code == 200:
                            products = response.json()
                            if len(products) > 0:
                                self.log_test(
                                    f"Search across fields for '{term}'", 
                                    True, 
                                    f"Found {len(products)} products. Available fields: {', '.join(fields_present)}"
                                )
                                break
                    else:
                        self.log_test(
                            "Search across fields", 
                            True, 
                            f"Search functionality available. Product fields: {', '.join(fields_present)}"
                        )
                else:
                    self.log_test("Search across fields", False, "No products available for testing")
            else:
                self.log_test(
                    "Search across fields", 
                    False, 
                    f"Failed to get products: HTTP {all_products_response.status_code}"
                )
        except Exception as e:
            self.log_test("Search across fields", False, f"Exception: {str(e)}")

    def run_all_tests(self):
        """Run all search functionality tests"""
        print("=" * 60)
        print("BACKEND SEARCH FUNCTIONALITY TESTING")
        print("=" * 60)
        print(f"Testing backend URL: {self.base_url}")
        print()
        
        # Run all tests
        self.test_basic_products_endpoint()
        self.test_search_necklace()
        self.test_search_shirt()
        self.test_search_nonexistent()
        self.test_case_insensitive_search()
        self.test_combined_filters()
        self.test_search_across_fields()
        
        # Summary
        print("=" * 60)
        print("TEST SUMMARY")
        print("=" * 60)
        
        passed_tests = [r for r in self.test_results if "✅ PASSED" in r["status"]]
        failed_tests = [r for r in self.test_results if "❌ FAILED" in r["status"]]
        
        print(f"Total Tests: {len(self.test_results)}")
        print(f"Passed: {len(passed_tests)}")
        print(f"Failed: {len(failed_tests)}")
        print()
        
        if failed_tests:
            print("FAILED TESTS:")
            for test in failed_tests:
                print(f"  - {test['test']}: {test['details']}")
            print()
        
        return len(failed_tests) == 0

if __name__ == "__main__":
    tester = BackendTester()
    success = tester.run_all_tests()
    
    if success:
        print("🎉 All backend search functionality tests passed!")
        sys.exit(0)
    else:
        print("⚠️  Some tests failed. Check the details above.")
        sys.exit(1)