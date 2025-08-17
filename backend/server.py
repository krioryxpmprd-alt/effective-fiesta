from fastapi import FastAPI, APIRouter, HTTPException, File, UploadFile, Request, Depends
from fastapi.responses import JSONResponse, FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from typing import List, Optional
import uuid
from datetime import datetime
import shutil

# Import models and database
from models import (
    Product, Category, Order, PaymentTransaction, OrderCreate, 
    ProductFilter, CheckoutRequest, FileUploadResponse
)
from database import get_database, Database
from seed_data import MOCK_PRODUCTS, MOCK_CATEGORIES
import payment_router

# Import Stripe integration
from emergentintegrations.payments.stripe.checkout import (
    StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, 
    CheckoutSessionRequest
)

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create upload directory
UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

# Create the main app without a prefix
app = FastAPI(title="PetWear Studio API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Stripe configuration
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY')
if not STRIPE_API_KEY:
    logger.error("STRIPE_API_KEY not found in environment variables")


def get_stripe_checkout(request: Request) -> StripeCheckout:
    """Get Stripe checkout instance with dynamic webhook URL"""
    host_url = str(request.base_url).rstrip('/')
    webhook_url = f"{host_url}/api/webhook/stripe"
    return StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)


# Database dependency
async def get_db() -> Database:
    return get_database()


# Health check
@api_router.get("/")
async def root():
    return {"message": "PetWear Studio API is running"}


# Database info endpoint
@api_router.get("/database/info")
async def database_info(db: Database = Depends(get_db)):
    """Get database information and statistics"""
    try:
        products_count = await db.products.count_documents({})
        categories_count = await db.categories.count_documents({})
        orders_count = await db.orders.count_documents({})
        
        # Get database name from environment
        db_name = os.environ.get('DB_NAME', 'mock_test123')
        
        return {
            "database_name": db_name,
            "status": "connected",
            "collections": {
                "products": products_count,
                "categories": categories_count,
                "orders": orders_count
            }
        }
    except Exception as e:
        return {
            "database_name": os.environ.get('DB_NAME', 'mock_test123'),
            "status": "error",
            "error": str(e)
        }


# Product endpoints
@api_router.get("/products", response_model=List[Product])
async def get_products(
    category: Optional[str] = None,
    search: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    in_stock: Optional[bool] = None,
    sort_by: Optional[str] = "featured",
    skip: int = 0,
    limit: int = 100,
    db: Database = Depends(get_db)
):
    """Get products with optional filtering and pagination"""
    filters = ProductFilter(
        category=category,
        search=search,
        min_price=min_price,
        max_price=max_price,
        in_stock=in_stock,
        sort_by=sort_by
    )
    
    products = await db.get_products(filters, skip, limit)
    return products


@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str, db: Database = Depends(get_db)):
    """Get a single product by ID"""
    product = await db.get_product_by_id(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


# Admin Product Management Endpoints
@api_router.post("/admin/products", response_model=Product)
async def create_product(product: Product, db: Database = Depends(get_db)):
    """Create a new product (Admin only)"""
    # Generate unique product_id if not provided
    if not product.product_id:
        import uuid
        product.product_id = str(uuid.uuid4())
    
    # Set timestamps
    product.created_at = datetime.utcnow()
    product.updated_at = datetime.utcnow()
    
    created_product = await db.create_product(product)
    logger.info(f"Created new product: {created_product.name} (ID: {created_product.product_id})")
    return created_product


@api_router.put("/admin/products/{product_id}", response_model=Product)
async def update_product(product_id: str, product_update: Product, db: Database = Depends(get_db)):
    """Update an existing product (Admin only)"""
    existing_product = await db.get_product_by_id(product_id)
    if not existing_product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Maintain the original product_id and created_at
    product_update.product_id = product_id
    product_update.created_at = existing_product.created_at
    product_update.updated_at = datetime.utcnow()
    
    updated_product = await db.update_product(product_id, product_update)
    logger.info(f"Updated product: {updated_product.name} (ID: {product_id})")
    return updated_product


@api_router.delete("/admin/products/{product_id}")
async def delete_product(product_id: str, db: Database = Depends(get_db)):
    """Delete a product (Admin only)"""
    existing_product = await db.get_product_by_id(product_id)
    if not existing_product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    await db.delete_product(product_id)
    logger.info(f"Deleted product: {existing_product.name} (ID: {product_id})")
    return {"message": f"Product {product_id} deleted successfully"}


# File upload endpoint
@api_router.post("/upload", response_model=FileUploadResponse)
async def upload_file(file: UploadFile = File(...)):
    """Upload a file and return the URL"""
    try:
        # Create uploads directory if it doesn't exist
        upload_dir = "uploads"
        os.makedirs(upload_dir, exist_ok=True)
        
        # Generate unique filename
        file_extension = os.path.splitext(file.filename)[1] if file.filename else '.jpg'
        unique_filename = f"{uuid.uuid4()}{file_extension}"
        file_path = os.path.join(upload_dir, unique_filename)
        
        # Save file
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
        
        # Return URL (relative to backend)
        file_url = f"/uploads/{unique_filename}"
        
        logger.info(f"File uploaded successfully: {file_url}")
        
        return FileUploadResponse(
            url=file_url,
            filename=unique_filename
        )
        
    except Exception as e:
        logger.error(f"Error uploading file: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to upload file: {str(e)}")


# Static file serving for uploads
@api_router.get("/uploads/{filename}")
async def get_uploaded_file(filename: str):
    """Serve uploaded files"""
    file_path = os.path.join("uploads", filename)
    if os.path.exists(file_path):
        return FileResponse(file_path)
    else:
        raise HTTPException(status_code=404, detail="File not found")


# File upload endpoint
@api_router.post("/upload", response_model=FileUploadResponse)
async def upload_file(file: UploadFile = File(...)):
    """Upload pet photo for customization"""
    if not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    # Generate unique filename
    file_extension = file.filename.split('.')[-1] if '.' in file.filename else 'jpg'
    unique_filename = f"{uuid.uuid4().hex}.{file_extension}"
    file_path = UPLOAD_DIR / unique_filename
    
    # Save file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Return URL (in production, this would be a proper URL)
    file_url = f"/uploads/{unique_filename}"
    
    return FileUploadResponse(
        url=file_url,
        filename=unique_filename
    )


# Order endpoints
@api_router.post("/orders", response_model=Order)
async def create_order(order_data: OrderCreate, db: Database = Depends(get_db)):
    """Create a new order"""
    order = Order(
        customer_info=order_data.customer_info,
        items=order_data.items,
        pricing=order_data.pricing
    )
    
    created_order = await db.create_order(order)
    return created_order


@api_router.get("/orders/{order_id}", response_model=Order)
async def get_order(order_id: str, db: Database = Depends(get_db)):
    """Get order by ID"""
    order = await db.get_order_by_id(order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


# Stripe Payment endpoints
@api_router.post("/payment/create-checkout", response_model=CheckoutSessionResponse)
async def create_checkout_session(
    checkout_data: CheckoutRequest,
    request: Request,
    db: Database = Depends(get_db)
):
    """Create Stripe checkout session for order payment"""
    try:
        stripe_checkout = get_stripe_checkout(request)
        
        # Create order first
        order = Order(
            customer_info=checkout_data.order_data.customer_info,
            items=checkout_data.order_data.items,
            pricing=checkout_data.order_data.pricing
        )
        created_order = await db.create_order(order)
        
        # Calculate total amount (ensure it's float)
        total_amount = float(checkout_data.order_data.pricing.total)
        
        # Build success and cancel URLs using origin
        origin_url = checkout_data.origin_url.rstrip('/')
        success_url = f"{origin_url}/checkout/success?session_id={{CHECKOUT_SESSION_ID}}&order_id={created_order.order_number}"
        cancel_url = f"{origin_url}/checkout/cancel"
        
        # Create checkout session request
        checkout_request = CheckoutSessionRequest(
            amount=total_amount,
            currency="usd",
            success_url=success_url,
            cancel_url=cancel_url,
            metadata={
                "order_id": created_order.order_number,
                "customer_email": created_order.customer_info.email,
                "source": "petwear_studio"
            }
        )
        
        # Create Stripe checkout session
        session = await stripe_checkout.create_checkout_session(checkout_request)
        
        # Create payment transaction record
        payment_transaction = PaymentTransaction(
            session_id=session.session_id,
            amount=total_amount,
            currency="usd",
            payment_status="pending",
            status="initiated",
            order_id=created_order.order_number,
            customer_email=created_order.customer_info.email,
            metadata=checkout_request.metadata
        )
        
        await db.create_payment_transaction(payment_transaction)
        
        # Update order with stripe session ID
        await db.update_order_payment_status(
            created_order.order_number, 
            "pending", 
            session.session_id
        )
        
        logger.info(f"Created checkout session for order {created_order.order_number}")
        return session
        
    except Exception as e:
        logger.error(f"Error creating checkout session: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create checkout session: {str(e)}")


@api_router.get("/payment/status/{session_id}", response_model=CheckoutStatusResponse)
async def get_payment_status(
    session_id: str,
    request: Request,
    db: Database = Depends(get_db)
):
    """Get payment status for a checkout session"""
    try:
        stripe_checkout = get_stripe_checkout(request)
        
        # Get status from Stripe
        checkout_status = await stripe_checkout.get_checkout_status(session_id)
        
        # Get existing transaction
        transaction = await db.get_payment_transaction_by_session_id(session_id)
        if not transaction:
            raise HTTPException(status_code=404, detail="Payment transaction not found")
        
        # Update transaction status if changed
        if transaction.payment_status != checkout_status.payment_status:
            await db.update_payment_transaction_status(
                session_id,
                checkout_status.payment_status,
                checkout_status.status
            )
            
            # Update order status if payment is successful
            if checkout_status.payment_status == "paid" and transaction.order_id:
                await db.update_order_payment_status(transaction.order_id, "paid")
                logger.info(f"Payment completed for order {transaction.order_id}")
        
        return checkout_status
        
    except Exception as e:
        logger.error(f"Error getting payment status: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to get payment status: {str(e)}")


@api_router.post("/webhook/stripe")
async def stripe_webhook(
    request: Request,
    db: Database = Depends(get_db)
):
    """Handle Stripe webhook events"""
    try:
        stripe_checkout = get_stripe_checkout(request)
        
        # Get raw request body
        body = await request.body()
        stripe_signature = request.headers.get("stripe-signature")
        
        # Handle webhook
        webhook_response = await stripe_checkout.handle_webhook(body, stripe_signature)
        
        # Process webhook event
        if webhook_response.session_id:
            transaction = await db.get_payment_transaction_by_session_id(webhook_response.session_id)
            if transaction:
                # Update transaction status
                await db.update_payment_transaction_status(
                    webhook_response.session_id,
                    webhook_response.payment_status,
                    webhook_response.event_type
                )
                
                # Update order if payment successful
                if webhook_response.payment_status == "paid" and transaction.order_id:
                    await db.update_order_payment_status(transaction.order_id, "paid")
                    logger.info(f"Webhook: Payment completed for order {transaction.order_id}")
        
        return JSONResponse({"status": "success"}, status_code=200)
        
    except Exception as e:
        logger.error(f"Webhook error: {str(e)}")
        return JSONResponse({"error": str(e)}, status_code=400)


# Include routers
app.include_router(api_router)
app.include_router(payment_router.router, prefix="/api")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup_event():
    """Initialize database connection on startup - NO SEEDING"""
    try:
        db = get_database()
        
        # Check database connection and log existing data
        products_count = await db.products.count_documents({})
        categories_count = await db.categories.count_documents({})
        
        logger.info(f"Connected to database 'mock_test123'")
        logger.info(f"Using existing data: {products_count} products and {categories_count} categories")
        logger.info("Seeding disabled - using user's existing database data only")
        
        # NO SEEDING - Use only existing data from user's database
        
    except Exception as e:
        logger.error(f"Error connecting to database: {e}")


@app.on_event("shutdown")
async def shutdown_event():
    """Close database connections on shutdown"""
    db = get_database()
    await db.close()