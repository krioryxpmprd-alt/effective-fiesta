import smtplib
import os
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Dict, Any
import logging

logger = logging.getLogger(__name__)

class EmailService:
    def __init__(self):
        self.smtp_server = "smtp.gmail.com"
        self.smtp_port = 587
        self.sender_email = None
        self.sender_password = None
        self._initialize()
    
    def _initialize(self):
        """Initialize Gmail SMTP configuration"""
        try:
            self.sender_email = os.environ.get('GMAIL_EMAIL')
            self.sender_password = os.environ.get('GMAIL_APP_PASSWORD')
            
            if self.sender_email and self.sender_password:
                logger.info("Gmail SMTP email service initialized successfully")
            else:
                logger.warning("Gmail credentials not found. Email notifications disabled.")
                logger.warning("Please set GMAIL_EMAIL and GMAIL_APP_PASSWORD in .env file")
        except Exception as e:
            logger.error(f"Failed to initialize Gmail SMTP: {e}")
    
    def send_order_notification(self, order_data: Dict[str, Any], recipient_email: str = "krioryxpmprd@gmail.com"):
        """
        Send order notification email to business owner via Gmail SMTP
        
        Args:
            order_data: Dictionary containing order information
            recipient_email: Email address to send notification to
        """
        if not self.sender_email or not self.sender_password:
            logger.warning("Gmail SMTP not configured. Skipping email notification.")
            return False
        
        try:
            # Create HTML email content
            html_content = self._create_order_email_html(order_data)
            
            # Create message
            message = MIMEMultipart("alternative")
            message["Subject"] = f"New Order #{order_data.get('id', 'Unknown')} - PetWear Studio"
            message["From"] = self.sender_email
            message["To"] = recipient_email
            
            # Create HTML part
            html_part = MIMEText(html_content, "html")
            message.attach(html_part)
            
            # Send email via Gmail SMTP
            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.starttls()  # Enable TLS encryption
                server.login(self.sender_email, self.sender_password)
                text = message.as_string()
                server.sendmail(self.sender_email, recipient_email, text)
            
            logger.info(f"Order notification email sent successfully to {recipient_email} via Gmail SMTP")
            return True
                
        except smtplib.SMTPAuthenticationError:
            logger.error("Gmail SMTP Authentication failed. Please check your email and app password.")
            return False
        except smtplib.SMTPException as e:
            logger.error(f"SMTP error sending email: {e}")
            return False
        except Exception as e:
            logger.error(f"Error sending order notification email: {e}")
            return False
    
    def _create_order_email_html(self, order_data: Dict[str, Any]) -> str:
        """Create HTML content for order notification email"""
        
        customer_info = order_data.get('customer_info', {})
        items = order_data.get('items', [])
        pricing = order_data.get('pricing', {})
        payment_status = order_data.get('payment_status', 'unknown')
        order_id = order_data.get('id', 'Unknown')
        created_at = order_data.get('created_at', 'Unknown')
        
        # Build items HTML
        items_html = ""
        for item in items:
            customization = item.get('customization', {})
            
            # Handle customization details
            custom_text = customization.get('text', 'None')
            font_style = customization.get('font', 'None')
            uploaded_images = customization.get('uploaded_image_url', 'None')
            color = customization.get('color', 'Not specified')
            size = customization.get('size', 'Not specified')
            
            items_html += f"""
            <tr style="border-bottom: 1px solid #eee;">
                <td style="padding: 15px; vertical-align: top;">
                    <strong>{item.get('name', 'Unknown Product')}</strong><br>
                    <small>Product ID: {item.get('product_id', 'N/A')}</small>
                </td>
                <td style="padding: 15px; vertical-align: top;">
                    Size: {size}<br>
                    Color: {color}<br>
                    Quantity: {item.get('quantity', 1)}
                </td>
                <td style="padding: 15px; vertical-align: top;">
                    <strong>Customization:</strong><br>
                    Text: "{custom_text}"<br>
                    Font: {font_style}<br>
                    Images: {uploaded_images if uploaded_images != 'None' else 'None uploaded'}
                </td>
                <td style="padding: 15px; text-align: right; vertical-align: top;">
                    ${item.get('unit_price', 0):.2f} each<br>
                    <strong>${item.get('total_price', 0):.2f}</strong>
                </td>
            </tr>
            """
        
        # Build shipping address
        shipping_address = order_data.get('shipping_address', {})
        shipping_html = f"""
        {shipping_address.get('full_name', 'N/A')}<br>
        {shipping_address.get('address_line_1', '')}<br>
        {shipping_address.get('address_line_2', '') + '<br>' if shipping_address.get('address_line_2') else ''}
        {shipping_address.get('city', '')}, {shipping_address.get('state', '')} {shipping_address.get('zip_code', '')}<br>
        {shipping_address.get('country', 'US')}
        """
        
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>New Order Notification</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #ff7130, #ff9500); color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                <h1 style="margin: 0; font-size: 28px;">🎉 New Order Received!</h1>
                <p style="margin: 5px 0 0 0; font-size: 16px;">Order #{order_id}</p>
            </div>
            
            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                <h2 style="color: #ff7130; margin-top: 0;">Order Details</h2>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                    <div>
                        <strong>Order ID:</strong> #{order_id}<br>
                        <strong>Date:</strong> {created_at}<br>
                        <strong>Payment Status:</strong> <span style="color: {'green' if payment_status == 'paid' else 'orange'}; font-weight: bold;">{payment_status.title()}</span>
                    </div>
                    <div>
                        <strong>Total Amount:</strong> ${pricing.get('total', 0):.2f}<br>
                        <strong>Items Count:</strong> {len(items)}<br>
                    </div>
                </div>
            </div>
            
            <div style="background: white; border: 1px solid #ddd; border-radius: 8px; margin-bottom: 20px;">
                <h3 style="background: #ff7130; color: white; margin: 0; padding: 15px; border-radius: 8px 8px 0 0;">Customer Information</h3>
                <div style="padding: 20px;">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                        <div>
                            <strong>Name:</strong> {customer_info.get('full_name', 'N/A')}<br>
                            <strong>Email:</strong> {customer_info.get('email', 'N/A')}<br>
                            <strong>Phone:</strong> {customer_info.get('phone', 'N/A')}
                        </div>
                        <div>
                            <strong>Shipping Address:</strong><br>
                            <div style="margin-left: 10px; color: #666;">
                                {shipping_html}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div style="background: white; border: 1px solid #ddd; border-radius: 8px; margin-bottom: 20px;">
                <h3 style="background: #ff7130; color: white; margin: 0; padding: 15px; border-radius: 8px 8px 0 0;">Ordered Items</h3>
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background: #f8f9fa;">
                            <th style="padding: 10px; text-align: left; border-bottom: 2px solid #ddd;">Product</th>
                            <th style="padding: 10px; text-align: left; border-bottom: 2px solid #ddd;">Details</th>
                            <th style="padding: 10px; text-align: left; border-bottom: 2px solid #ddd;">Customization</th>
                            <th style="padding: 10px; text-align: right; border-bottom: 2px solid #ddd;">Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items_html}
                    </tbody>
                </table>
            </div>
            
            <div style="background: #e8f5e8; border: 1px solid #4caf50; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
                <h3 style="color: #2e7d32; margin-top: 0;">Order Summary</h3>
                <div style="text-align: right;">
                    <div>Subtotal: ${pricing.get('subtotal', 0):.2f}</div>
                    <div>Tax: ${pricing.get('tax', 0):.2f}</div>
                    <div>Shipping: ${pricing.get('shipping', 0):.2f}</div>
                    <div style="font-size: 18px; font-weight: bold; color: #2e7d32; border-top: 2px solid #4caf50; padding-top: 10px; margin-top: 10px;">
                        Total: ${pricing.get('total', 0):.2f}
                    </div>
                </div>
            </div>
            
            <div style="background: #fff3cd; border: 1px solid #ffc107; border-radius: 8px; padding: 15px; margin-bottom: 20px;">
                <h4 style="color: #856404; margin-top: 0;">Next Steps:</h4>
                <ul style="color: #856404; margin: 0;">
                    <li>Process the order and prepare items for shipping</li>
                    <li>Contact customer if clarification needed for customization</li>
                    <li>Update order status once shipped</li>
                </ul>
            </div>
            
            <div style="text-align: center; padding: 20px; color: #666; border-top: 2px solid #eee;">
                <p style="margin: 0;">This is an automated notification from PetWear Studio</p>
                <p style="margin: 5px 0 0 0; font-size: 14px;">
                    If you have any questions, please check your admin panel or contact support.
                </p>
            </div>
        </body>
        </html>
        """
        
        return html_content

# Create global email service instance
email_service = EmailService()