from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from models import CheckoutRequest, PaymentStatus
from database import get_database, Database
from emergentintegrations.payments.stripe.checkout import StripeCheckout
from email_service import email_service
import logging
import os

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/payment", tags=["payment"])

async def send_order_email_notification(order_data: dict):
    """Background task to send order notification email"""
    try:
        success = email_service.send_order_notification(order_data)
        if success:
            logger.info(f"Order notification email sent for order {order_data.get('id', 'unknown')}")
        else:
            logger.warning(f"Failed to send order notification email for order {order_data.get('id', 'unknown')}")
    except Exception as e:
        logger.error(f"Error in email notification background task: {e}")

@router.post("/create-checkout")
async def create_checkout(
    request: CheckoutRequest, 
    background_tasks: BackgroundTasks,
    db: Database = Depends(get_database)
):
    """Create Stripe checkout session and send order notification email"""
    try:
        # Get Stripe API key
        stripe_key = os.environ.get('STRIPE_API_KEY')
        if not stripe_key:
            raise HTTPException(status_code=500, detail="Stripe API key not configured")

        # Create order in database first
        order = await db.create_order(request.order_data)
        logger.info(f"Created order {order.id} in database")

        # Initialize Stripe checkout
        stripe_checkout = StripeCheckout(api_key=stripe_key)

        # Prepare line items for Stripe
        line_items = []
        for item in request.order_data.items:
            line_items.append({
                "price_data": {
                    "currency": "usd",
                    "product_data": {
                        "name": item.name,
                        "description": f"Size: {item.customization.size if item.customization else 'N/A'}, Color: {item.customization.color if item.customization else 'N/A'}"
                    },
                    "unit_amount": int(item.unit_price * 100)  # Convert to cents
                },
                "quantity": item.quantity
            })

        # Create checkout session request
        from emergentintegrations.payments.stripe.checkout import CheckoutSessionRequest
        
        checkout_request = CheckoutSessionRequest(
            line_items=line_items,
            success_url=f"{request.origin_url}/checkout/success?session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=f"{request.origin_url}/checkout/cancel",
            metadata={"order_id": str(order.id)},
            locale="sk"  # Set Slovak language for Stripe checkout page
        )

        # Create the session
        checkout_response = stripe_checkout.create_session(checkout_request)
        
        logger.info(f"Created Stripe checkout session {checkout_response.session_id} for order {order.id}")

        # Add email notification to background tasks
        # Convert order to dict for email service
        order_dict = order.dict()
        order_dict['payment_status'] = 'pending'  # Initially pending
        background_tasks.add_task(send_order_email_notification, order_dict)

        return {
            "session_id": checkout_response.session_id,
            "url": checkout_response.url,
            "order_id": str(order.id)
        }

    except Exception as e:
        logger.error(f"Error creating checkout session: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to create checkout session: {str(e)}")


@router.get("/status/{session_id}")
async def get_payment_status(session_id: str, db: Database = Depends(get_database)):
    """Get payment status and update order if completed"""
    try:
        stripe_key = os.environ.get('STRIPE_API_KEY')
        if not stripe_key:
            raise HTTPException(status_code=500, detail="Stripe API key not configured")

        # Initialize Stripe checkout
        stripe_checkout = StripeCheckout(api_key=stripe_key)
        
        # Get session status
        status_response = stripe_checkout.get_session_status(session_id)
        
        if not status_response:
            raise HTTPException(status_code=404, detail="Session not found")

        # Get order from metadata (we'll need to implement this in the StripeCheckout class)
        # For now, we'll extract order_id from the session metadata
        order_id = None
        if hasattr(status_response, 'metadata') and status_response.metadata:
            order_id = status_response.metadata.get('order_id')
        
        status = status_response.status if hasattr(status_response, 'status') else 'unknown'
        
        # Update order status if payment completed
        if status == 'complete' and order_id:  # Stripe uses 'complete' not 'paid'
            try:
                await db.update_order_status(order_id, 'paid')
                logger.info(f"Updated order {order_id} status to paid")
                
                # Send updated email notification with paid status
                order = await db.get_order_by_id(order_id)
                if order:
                    order_dict = order.dict()
                    order_dict['payment_status'] = 'paid'
                    # Send immediate email (not background task since this is a status check)
                    email_service.send_order_notification(order_dict)
                    
            except Exception as e:
                logger.error(f"Error updating order status: {e}")

        return PaymentStatus(
            session_id=session_id,
            status='paid' if status == 'complete' else status,  # Convert Stripe 'complete' to 'paid'
            order_id=order_id
        )

    except Exception as e:
        logger.error(f"Error getting payment status: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get payment status: {str(e)}")