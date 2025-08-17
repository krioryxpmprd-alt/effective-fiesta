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