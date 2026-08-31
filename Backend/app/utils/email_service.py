import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
import logging
from dotenv import load_dotenv
import pathlib

# Load environment variables from .env file - specify the exact path
env_path = pathlib.Path(__file__).parents[3] / '.env'
load_dotenv(dotenv_path=env_path)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Email configuration. Defaults to development mode unless explicitly disabled.
DEV_MODE = os.getenv("EMAIL_DEV_MODE", "true").lower() != "false"

# Get email credentials from environment variables
EMAIL_SENDER = os.getenv("EMAIL_SENDER")
EMAIL_PASSWORD = os.getenv("EMAIL_PASSWORD")

# Log email configuration status
logger.info(f"Email sender: {EMAIL_SENDER}")
logger.info(f"Email password is {'configured' if EMAIL_PASSWORD else 'NOT configured'}")

# Force email credentials to be available
if not EMAIL_SENDER or not EMAIL_PASSWORD:
    logger.warning("Email credentials were not found in environment variables.")

def send_booking_email(to_email, restaurant_name, booking_date, booking_time, party_size):
    """Send a booking confirmation email to the customer"""
    subject = "Your BookTable Reservation Confirmation"

    body = f"""
    Hello!

    Your reservation was successful.
    
    Reservation Details:
    Restaurant: {restaurant_name}
    Date: {booking_date}
    Time: {booking_time}
    Party Size: {party_size}

    Thank you for booking with us!
    """

    logger.info(f"Preparing to send email to: {to_email}")
    logger.info(f"Subject: {subject}")
    logger.info(f"Email body length: {len(body)} characters")
    
    if DEV_MODE or not EMAIL_SENDER or not EMAIL_PASSWORD:
        logger.info(f"\n[DEV MODE] Booking email would be sent to: {to_email}")
        logger.info(f"Subject: {subject}")
        logger.info(f"Body: {body}")
        logger.info("Email not actually sent in development mode.")
        return True
    
    # Otherwise, attempt to send the real email
    msg = MIMEMultipart()
    msg['From'] = EMAIL_SENDER
    msg['To'] = to_email
    msg['Subject'] = subject

    msg.attach(MIMEText(body, 'plain'))

    try:
        logger.info(f"Attempting to send email to {to_email} using {EMAIL_SENDER}")
        server = smtplib.SMTP('smtp.gmail.com', 587)   
        server.starttls()
        
        # Gmail requires an app password for less secure apps
        # The password should be an app password, not the regular Gmail password
        server.login(EMAIL_SENDER, EMAIL_PASSWORD)
        
        # Send the email
        server.sendmail(EMAIL_SENDER, to_email, msg.as_string())
        server.quit()
        
        logger.info(f"Confirmation email successfully sent to {to_email}")
        return True
    except Exception as e:
        logger.error(f"Failed to send email: {str(e)}")
        # More detailed error information for debugging
        logger.error(f"Email sender: {EMAIL_SENDER}")
        logger.error(f"Email recipient: {to_email}")
        return False


def send_cancellation_email(to_email, restaurant_name, booking_date, booking_time, party_size):
    """Send a cancellation confirmation email to the customer"""
    subject = "Your BookTable Reservation Cancellation"

    body = f"""
    Hello,

    Your reservation has been successfully cancelled.

    Cancelled Reservation Details:
    Restaurant: {restaurant_name}
    Date: {booking_date}
    Time: {booking_time}
    Party Size: {party_size}

    We hope to see you again soon!

    - BookTable
    """

    # If in development mode or missing credentials, just log the email
    if DEV_MODE or not EMAIL_SENDER or not EMAIL_PASSWORD:
        logger.info(f"\n[DEV MODE] Cancellation email would be sent to: {to_email}")
        logger.info(f"Subject: {subject}")
        logger.info(f"Body: {body}")
        logger.info("Email not actually sent in development mode.")
        return True
    
    # Otherwise, attempt to send the real email
    msg = MIMEMultipart()
    msg['From'] = EMAIL_SENDER
    msg['To'] = to_email
    msg['Subject'] = subject

    msg.attach(MIMEText(body, 'plain'))

    try:
        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        server.login(EMAIL_SENDER, EMAIL_PASSWORD)
        server.sendmail(EMAIL_SENDER, to_email, msg.as_string())
        server.quit()
        logger.info(f"Cancellation email sent to {to_email}")
        return True
    except Exception as e:
        logger.error(f"Failed to send cancellation email: {str(e)}")
        return False
