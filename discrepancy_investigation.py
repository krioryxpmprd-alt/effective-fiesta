#!/usr/bin/env python3
"""
Product Discrepancy Investigation Script
Investigates the discrepancy between expected 9 products and actual API results
"""

import requests
import json
from datetime import datetime

# Backend URL from environment
BACKEND_URL = "https://85e6d0cf-c919-4999-92ee-9d1ec9d1f567.preview.emergentagent.com/api"

class DiscrepancyInvestigator:
    def __init__(self):
        self.base_url = BACKEND_URL
        self.session = requests.Session()
        
    def investigate_product_discrepancy(self):
        """Investigate the product count discrepancy"""
        print("=" * 80)
        print("PRODUCT DISCREPANCY INVESTIGATION")
        print("=" * 80)
        print(f"User expects: 9 products from mock_test123 database")
        print(f"Investigating API endpoint: {self.base_url}")
        print()
        
        # Step 1: Check database info
        print("🔍 STEP 1: Database Information")
        print("-" * 40)
        try:
            db_response = self.session.get(f"{self.base_url}/database/info")
            if db_response.status_code == 200:
                db_info = db_response.json()
                db_name = db_info.get('database_name')
                status = db_info.get('status')
                collections = db_info.get('collections', {})
                products_count = collections.get('products', 0)
                
                print(f"✅ Database Name: {db_name}")
                print(f"✅ Connection Status: {status}")
                print(f"✅ Products in Database: {products_count}")
                print(f"✅ Categories in Database: {collections.get('categories', 0)}")
                print(f"✅ Orders in Database: {collections.get('orders', 0)}")
                print()
                
                if products_count != 9:
                    print(f"⚠️  DISCREPANCY FOUND: Database reports {products_count} products, but user expects 9")
                    print()
            else:
                print(f"❌ Failed to get database info: HTTP {db_response.status_code}")
                return
        except Exception as e:
            print(f"❌ Exception getting database info: {str(e)}")
            return
        
        # Step 2: Get all products and list them
        print("🔍 STEP 2: Complete Product Listing")
        print("-" * 40)
        try:
            products_response = self.session.get(f"{self.base_url}/products")
            if products_response.status_code == 200:
                products = products_response.json()
                actual_count = len(products)
                
                print(f"✅ API returned {actual_count} products")
                print()
                
                if actual_count != 9:
                    print(f"⚠️  DISCREPANCY CONFIRMED: API returns {actual_count} products, user expects 9")
                    print(f"   Extra products: {actual_count - 9}")
                    print()
                
                print("📋 COMPLETE PRODUCT LIST:")
                print("-" * 60)
                for i, product in enumerate(products, 1):
                    product_id = product.get('product_id', 'N/A')
                    name = product.get('name', 'N/A')
                    category = product.get('category', 'N/A')
                    price = product.get('price', 'N/A')
                    created_at = product.get('created_at', 'N/A')
                    
                    print(f"{i:2d}. ID: {product_id}")
                    print(f"    Name: {name}")
                    print(f"    Category: {category}")
                    print(f"    Price: ${price}")
                    print(f"    Created: {created_at}")
                    print()
                
                return products
            else:
                print(f"❌ Failed to get products: HTTP {products_response.status_code}")
                return []
        except Exception as e:
            print(f"❌ Exception getting products: {str(e)}")
            return []
    
    def analyze_product_origins(self, products):
        """Analyze where products might have come from"""
        print("🔍 STEP 3: Product Origin Analysis")
        print("-" * 40)
        
        if not products:
            print("❌ No products to analyze")
            return
        
        # Categorize products by likely origin
        original_products = []
        test_products = []
        admin_created = []
        
        for product in products:
            name = product.get('name', '').lower()
            product_id = product.get('product_id', '')
            created_at = product.get('created_at', '')
            
            # Check if it looks like a test product
            if 'test' in name or 'custom pet bandana' in name:
                test_products.append(product)
            # Check if it has UUID-style product_id (likely admin created)
            elif len(product_id) > 20 and '-' in product_id:
                admin_created.append(product)
            else:
                original_products.append(product)
        
        print(f"📊 PRODUCT ORIGIN ANALYSIS:")
        print(f"   Original/Seeded Products: {len(original_products)}")
        print(f"   Test Products: {len(test_products)}")
        print(f"   Admin Created Products: {len(admin_created)}")
        print()
        
        if test_products:
            print("🧪 TEST PRODUCTS FOUND:")
            for product in test_products:
                print(f"   - {product.get('name')} (ID: {product.get('product_id')})")
            print()
        
        if admin_created:
            print("🔧 ADMIN CREATED PRODUCTS:")
            for product in admin_created:
                print(f"   - {product.get('name')} (ID: {product.get('product_id')})")
            print()
        
        # Expected original products (from seed data)
        expected_original = 9
        if len(original_products) != expected_original:
            print(f"⚠️  ORIGINAL PRODUCT COUNT MISMATCH:")
            print(f"   Expected: {expected_original}")
            print(f"   Found: {len(original_products)}")
            print()
    
    def check_for_caching_issues(self):
        """Check for potential caching issues"""
        print("🔍 STEP 4: Caching Issue Investigation")
        print("-" * 40)
        
        # Make multiple requests to see if results are consistent
        try:
            counts = []
            for i in range(3):
                response = self.session.get(f"{self.base_url}/products")
                if response.status_code == 200:
                    products = response.json()
                    counts.append(len(products))
                else:
                    print(f"❌ Request {i+1} failed: HTTP {response.status_code}")
                    return
            
            if len(set(counts)) == 1:
                print(f"✅ Consistent results across 3 requests: {counts[0]} products each time")
                print("   No caching inconsistency detected")
            else:
                print(f"⚠️  INCONSISTENT RESULTS DETECTED:")
                print(f"   Request counts: {counts}")
                print("   This suggests a caching or concurrency issue")
            print()
            
        except Exception as e:
            print(f"❌ Exception during caching test: {str(e)}")
    
    def generate_recommendations(self, products):
        """Generate recommendations to fix the discrepancy"""
        print("🔍 STEP 5: Recommendations")
        print("-" * 40)
        
        actual_count = len(products) if products else 0
        expected_count = 9
        extra_count = actual_count - expected_count
        
        print(f"📋 DISCREPANCY SUMMARY:")
        print(f"   Expected Products: {expected_count}")
        print(f"   Actual Products: {actual_count}")
        print(f"   Extra Products: {extra_count}")
        print()
        
        if extra_count > 0:
            print(f"💡 RECOMMENDATIONS:")
            print(f"   1. The extra {extra_count} products were likely created during testing")
            print(f"   2. Check if test products should be removed from the database")
            print(f"   3. Consider implementing test data cleanup after testing")
            print(f"   4. Verify if the user's original 9 products are still intact")
            print(f"   5. Consider using a separate test database to avoid contaminating user data")
            print()
        else:
            print(f"✅ Product count matches expectations")
    
    def run_investigation(self):
        """Run the complete investigation"""
        products = self.investigate_product_discrepancy()
        if products:
            self.analyze_product_origins(products)
            self.check_for_caching_issues()
            self.generate_recommendations(products)
        
        print("=" * 80)
        print("INVESTIGATION COMPLETE")
        print("=" * 80)

if __name__ == "__main__":
    investigator = DiscrepancyInvestigator()
    investigator.run_investigation()