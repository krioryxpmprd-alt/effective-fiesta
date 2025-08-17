from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from models import CheckoutRequest, PaymentStatus
from database import get_database, Database
from emergentintegrations.payments.stripe.checkout import (
    create_checkout_session,
    get_session_details,
    verify_session_status
)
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

        # Create Stripe checkout session
        checkout_session = create_checkout_session(
            line_items=line_items,
            success_url=f"{request.origin_url}/checkout/success?session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=f"{request.origin_url}/checkout/cancel",
            api_key=stripe_key,
            metadata={"order_id": str(order.id)}
        )

        logger.info(f"Created Stripe checkout session {checkout_session['id']} for order {order.id}")

        # Add email notification to background tasks
        # Convert order to dict for email service
        order_dict = order.dict()
        order_dict['payment_status'] = 'pending'  # Initially pending
        background_tasks.add_task(send_order_email_notification, order_dict)

        return {
            "session_id": checkout_session["id"],
            "url": checkout_session["url"],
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

        # Get session details from Stripe
        session_details = get_session_details(session_id, stripe_key)
        
        if not session_details:
            raise HTTPException(status_code=404, detail="Session not found")

        # Get order from metadata
        order_id = session_details.get('metadata', {}).get('order_id')
        
        status = session_details.get('payment_status', 'unknown')
        
        # Update order status if payment completed
        if status == 'paid' and order_id:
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
            status=status,
            order_id=order_id
        )

    except Exception as e:
        logger.error(f"Error getting payment status: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get payment status: {str(e)}")