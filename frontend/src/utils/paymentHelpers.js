import { apiService } from '../services/api';

// Get URL parameters
export const getUrlParameter = (name) => {
  name = name.replace(/[\[]/, '\\[').replace(/[\]]/, '\\]');
  const regex = new RegExp('[\\?&]' + name + '=([^&#]*)');
  const results = regex.exec(window.location.search);
  return results === null ? '' : decodeURIComponent(results[1].replace(/\+/g, ' '));
};

// Poll payment status
export const pollPaymentStatus = async (sessionId, onStatusUpdate, attempts = 0) => {
  const maxAttempts = 10;
  const pollInterval = 2000; // 2 seconds

  if (attempts >= maxAttempts) {
    onStatusUpdate('Payment status check timed out. Please check your email for confirmation.', 'error');
    return;
  }

  try {
    const data = await apiService.getPaymentStatus(sessionId);
    
    if (data.payment_status === 'paid') {
      onStatusUpdate('Payment successful! Thank you for your purchase.', 'success', data);
      return data;
    } else if (data.status === 'expired') {
      onStatusUpdate('Payment session expired. Please try again.', 'error', data);
      return data;
    }

    // If payment is still pending, continue polling
    onStatusUpdate('Payment is being processed...', 'pending', data);
    
    setTimeout(() => {
      pollPaymentStatus(sessionId, onStatusUpdate, attempts + 1);
    }, pollInterval);
    
  } catch (error) {
    console.error('Error checking payment status:', error);
    onStatusUpdate('Error checking payment status. Please try again.', 'error');
  }
};

// Process checkout with Stripe
export const processCheckout = async (orderData) => {
  try {
    // Get current origin URL
    const originUrl = window.location.origin;
    
    // Add origin_url to the order_data as required by OrderCreate model
    const orderDataWithOrigin = {
      ...orderData,
      origin_url: originUrl
    };
    
    const checkoutData = {
      order_data: orderDataWithOrigin,
      origin_url: originUrl  // Also required at top level by CheckoutRequest model
    };

    // Create checkout session
    const session = await apiService.createCheckoutSession(checkoutData);
    
    // Redirect to Stripe Checkout
    if (session.url) {
      window.location.href = session.url;
    } else {
      throw new Error('No checkout URL received');
    }
    
  } catch (error) {
    console.error('Checkout error:', error);
    throw error;
  }
};

// Transform frontend cart data to API format
export const transformCartToOrderData = (cartItems, customerInfo, pricing) => {
  return {
    customer_info: {
      first_name: customerInfo.firstName,
      last_name: customerInfo.lastName,
      email: customerInfo.email,
      phone: customerInfo.phone || '',
      shipping_address: {
        address: customerInfo.address,
        city: customerInfo.city,
        state: customerInfo.state,
        zip_code: customerInfo.zipCode,
        country: customerInfo.country || 'US'
      },
      billing_address: customerInfo.sameAsShipping ? null : {
        address: customerInfo.billingAddress,
        city: customerInfo.billingCity,
        state: customerInfo.billingState,
        zip_code: customerInfo.billingZipCode
      }
    },
    items: cartItems.map(item => ({
      product_id: item.id,
      name: item.name,
      price: parseFloat(item.price),
      quantity: parseInt(item.quantity),
      customization: item.customization ? {
        text: item.customization.text || null,
        font: item.customization.font || null,
        uploaded_image_url: item.customization.uploadedImage || null,
        size: item.customization.size || null,
        color: item.customization.color || null
      } : null
    })),
    pricing: {
      subtotal: parseFloat(pricing.subtotal),
      shipping: parseFloat(pricing.shipping),
      tax: parseFloat(pricing.tax),
      discount: parseFloat(pricing.discount || 0),
      total: parseFloat(pricing.total)
    }
  };
};