from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from bson import ObjectId
import uuid


class PyObjectId(ObjectId):
    @classmethod
    def __get_pydantic_core_schema__(cls, source_type, handler):
        from pydantic_core import core_schema
        return core_schema.no_info_plain_validator_function(cls.validate)

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return ObjectId(v)

    @classmethod
    def __get_pydantic_json_schema__(cls, field_schema, handler):
        field_schema.update(type="string")
        return field_schema


class Category(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    category_id: str
    name: str
    slug: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}


class Product(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    product_id: str
    name: str
    category: str
    price: float
    original_price: Optional[float] = None
    description: str
    images: List[str]
    sizes: List[str]
    colors: List[str]
    rating: float
    reviews: int
    in_stock: bool = True
    features: List[str]
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}


class ProductCreate(BaseModel):
    product_id: str
    name: str
    category: str
    price: float
    original_price: Optional[float] = None
    description: str
    images: List[str]
    sizes: List[str]
    colors: List[str]
    rating: float
    reviews: int
    in_stock: bool = True
    features: List[str]


class Customization(BaseModel):
    text: Optional[str] = None
    font: Optional[str] = None
    uploaded_image_url: Optional[str] = None
    size: Optional[str] = None
    color: Optional[str] = None


class OrderItem(BaseModel):
    product_id: str
    name: str
    price: float
    quantity: int
    customization: Optional[Customization] = None


class CustomerInfo(BaseModel):
    first_name: str
    last_name: str
    email: str
    phone: Optional[str] = None
    shipping_address: Dict[str, Any]
    billing_address: Optional[Dict[str, Any]] = None


class OrderPricing(BaseModel):
    subtotal: float
    shipping: float
    tax: float
    discount: float = 0.0
    total: float


class Order(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    order_number: str = Field(default_factory=lambda: f"PE-{int(datetime.now().timestamp())}")
    customer_id: Optional[str] = None  # For future user auth
    customer_info: CustomerInfo
    items: List[OrderItem]
    pricing: OrderPricing
    payment_status: str = "pending"  # pending, paid, failed
    order_status: str = "pending"  # pending, processing, shipped, delivered
    stripe_payment_intent_id: Optional[str] = None
    stripe_session_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}


class OrderCreate(BaseModel):
    customer_info: CustomerInfo
    items: List[OrderItem]
    pricing: OrderPricing
    origin_url: str  # For Stripe success/cancel URLs


class PaymentTransaction(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    transaction_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    amount: float
    currency: str = "usd"
    payment_status: str = "pending"  # pending, paid, failed, expired
    status: str = "initiated"  # initiated, completed, failed, expired
    metadata: Optional[Dict[str, Any]] = None
    order_id: Optional[str] = None
    customer_email: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}


class ProductFilter(BaseModel):
    category: Optional[str] = None
    search: Optional[str] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    in_stock: Optional[bool] = None
    sort_by: Optional[str] = "featured"  # featured, price-low, price-high, rating, newest, popular


class CheckoutRequest(BaseModel):
    order_data: OrderCreate
    origin_url: str


class PaymentStatus(BaseModel):
    session_id: str
    status: str
    order_id: Optional[str] = None


class FileUploadResponse(BaseModel):
    url: str
    filename: str