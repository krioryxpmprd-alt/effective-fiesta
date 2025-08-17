from motor.motor_asyncio import AsyncIOMotorClient
from typing import List, Optional
import os
from models import Product, Category, Order, PaymentTransaction, ProductFilter
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

class Database:
    def __init__(self, mongo_url: str, db_name: str):
        self.client = AsyncIOMotorClient(mongo_url)
        self.db = self.client[db_name]
        self.products = self.db.products
        self.categories = self.db.categories
        self.orders = self.db.orders
        self.payment_transactions = self.db.payment_transactions

    async def close(self):
        self.client.close()

    # Product operations
    async def get_products(self, filters: ProductFilter = None, skip: int = 0, limit: int = 100) -> List[Product]:
        query = {}
        
        if filters:
            if filters.category and filters.category != "all":
                query["category"] = filters.category
            if filters.search:
                query["$or"] = [
                    {"name": {"$regex": filters.search, "$options": "i"}},
                    {"description": {"$regex": filters.search, "$options": "i"}}
                ]
            if filters.min_price is not None:
                query["price"] = {"$gte": filters.min_price}
            if filters.max_price is not None:
                if "price" in query:
                    query["price"]["$lte"] = filters.max_price
                else:
                    query["price"] = {"$lte": filters.max_price}
            if filters.in_stock is not None:
                query["in_stock"] = filters.in_stock

        # Sort options
        sort_options = {
            "price-low": [("price", 1)],
            "price-high": [("price", -1)],
            "rating": [("rating", -1)],
            "newest": [("created_at", -1)],
            "popular": [("reviews", -1)],
            "featured": [("created_at", -1)]  # Default sort
        }
        
        sort = sort_options.get(filters.sort_by if filters else "featured", [("created_at", -1)])
        
        cursor = self.products.find(query).sort(sort).skip(skip).limit(limit)
        products = []
        async for product in cursor:
            products.append(Product(**product))
        return products

    async def get_product_by_id(self, product_id: str) -> Optional[Product]:
        product = await self.products.find_one({"product_id": product_id})
        if product:
            return Product(**product)
        return None

    async def create_product(self, product: Product) -> Product:
        product.updated_at = datetime.utcnow()
        result = await self.products.insert_one(product.dict(by_alias=True))
        product.id = result.inserted_id
        return product

    async def update_product(self, product_id: str, product: Product) -> Product:
        """Update an existing product"""
        product.updated_at = datetime.utcnow()
        result = await self.products.replace_one(
            {"product_id": product_id}, 
            product.dict(by_alias=True)
        )
        if result.matched_count == 0:
            raise ValueError(f"Product with ID {product_id} not found")
        return product

    async def delete_product(self, product_id: str) -> bool:
        """Delete a product by ID"""
        result = await self.products.delete_one({"product_id": product_id})
        return result.deleted_count > 0

    async def seed_products(self, products: List[dict]):
        """Seed initial products if collection is empty"""
        count = await self.products.count_documents({})
        if count == 0:
            await self.products.insert_many(products)
            logger.info(f"Seeded {len(products)} products")

    # Category operations
    async def get_categories(self) -> List[Category]:
        cursor = self.categories.find({}).sort("name", 1)
        categories = []
        async for category in cursor:
            categories.append(Category(**category))
        return categories

    async def seed_categories(self, categories: List[dict]):
        """Seed initial categories if collection is empty"""
        count = await self.categories.count_documents({})
        if count == 0:
            await self.categories.insert_many(categories)
            logger.info(f"Seeded {len(categories)} categories")

    # Order operations
    async def create_order(self, order: Order) -> Order:
        order.updated_at = datetime.utcnow()
        result = await self.orders.insert_one(order.dict(by_alias=True))
        order.id = result.inserted_id
        return order

    async def get_order_by_id(self, order_id: str) -> Optional[Order]:
        order = await self.orders.find_one({"order_number": order_id})
        if order:
            return Order(**order)
        return None

    async def update_order_payment_status(self, order_id: str, payment_status: str, stripe_session_id: str = None):
        update_data = {
            "payment_status": payment_status,
            "updated_at": datetime.utcnow()
        }
        if stripe_session_id:
            update_data["stripe_session_id"] = stripe_session_id
        
        await self.orders.update_one(
            {"order_number": order_id},
            {"$set": update_data}
        )

    # Payment transaction operations
    async def create_payment_transaction(self, transaction: PaymentTransaction) -> PaymentTransaction:
        transaction.updated_at = datetime.utcnow()
        result = await self.payment_transactions.insert_one(transaction.dict(by_alias=True))
        transaction.id = result.inserted_id
        return transaction

    async def get_payment_transaction_by_session_id(self, session_id: str) -> Optional[PaymentTransaction]:
        transaction = await self.payment_transactions.find_one({"session_id": session_id})
        if transaction:
            return PaymentTransaction(**transaction)
        return None

    async def update_payment_transaction_status(self, session_id: str, payment_status: str, status: str):
        await self.payment_transactions.update_one(
            {"session_id": session_id},
            {
                "$set": {
                    "payment_status": payment_status,
                    "status": status,
                    "updated_at": datetime.utcnow()
                }
            }
        )

# Global database instance
db = None

def get_database() -> Database:
    global db
    if db is None:
        mongo_url = os.environ.get('MONGO_URL')
        db_name = os.environ.get('DB_NAME', 'mock_test123')  # Default to mock_test123
        logger.info(f"Connecting to MongoDB: {mongo_url} -> database: {db_name}")
        db = Database(mongo_url, db_name)
    return db