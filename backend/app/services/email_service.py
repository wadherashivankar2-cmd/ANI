import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.config import get_settings

settings = get_settings()

def send_otp_email(email: str, otp: str):
    """
    Sends a sleek, dark-themed HTML email containing the 6-digit verification code.
    Reads SMTP settings from environment configuration. If credentials are missing,
    it falls back to printing the code to the terminal console.
    """
    subject = "Verify Your Email - AniDost"
    sender = settings.SMTP_USER

    # Always print OTP to terminal logs for easy testing/debugging
    print("\n" + "="*80)
    print(f"  [DEVELOPMENT TRACE] OTP sent to: {email}")
    print(f"  [DEVELOPMENT TRACE] OTP CODE: {otp}")
    print("="*80 + "\n")

    # Sleek, dark-themed HTML email template
    html_content = f"""
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verify Your Email - AniDost</title>
        <style>
            body {{
                background-color: #030712;
                color: #f3f4f6;
                font-family: 'Inter', system-ui, -apple-system, sans-serif;
                margin: 0;
                padding: 40px 20px;
                -webkit-font-smoothing: antialiased;
            }}
            .card {{
                max-width: 480px;
                margin: 0 auto;
                background: linear-gradient(135deg, #0b0f19 0%, #111827 100%);
                border: 1px solid rgba(6, 182, 212, 0.2);
                border-radius: 24px;
                padding: 40px 32px;
                text-align: center;
                box-shadow: 0 20px 40px -15px rgba(6, 182, 212, 0.15);
            }}
            .logo {{
                font-size: 32px;
                font-weight: 900;
                letter-spacing: -0.05em;
                background: linear-gradient(90deg, #22d3ee 0%, #3b82f6 100%);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                margin-bottom: 24px;
                display: inline-block;
            }}
            .title {{
                font-size: 22px;
                font-weight: 700;
                color: #ffffff;
                margin-top: 0;
                margin-bottom: 12px;
                letter-spacing: -0.025em;
            }}
            .message {{
                color: #9ca3af;
                font-size: 15px;
                line-height: 1.6;
                margin-bottom: 32px;
            }}
            .otp-container {{
                background: rgba(3, 7, 18, 0.6);
                border: 1px solid rgba(6, 182, 212, 0.4);
                color: #22d3ee;
                font-size: 36px;
                font-weight: 800;
                letter-spacing: 8px;
                padding: 18px 24px;
                border-radius: 16px;
                display: inline-block;
                margin-bottom: 32px;
                box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.3);
            }}
            .expiry {{
                font-size: 13px;
                color: #f59e0b;
                margin-bottom: 24px;
                font-weight: 600;
            }}
            .footer {{
                font-size: 12px;
                color: #4b5563;
                margin-top: 32px;
                border-top: 1px solid rgba(255, 255, 255, 0.05);
                padding-top: 24px;
                line-height: 1.5;
            }}
        </style>
    </head>
    <body>
        <div class="card">
            <div class="logo">AniDost</div>
            <div class="title">Email Verification Code</div>
            <div class="message">
                Welcome to the guild! Please use the 6-digit verification code below to access your account.
            </div>
            <div class="otp-container">
                {otp}
            </div>
            <div class="expiry">
                ⚠️ This verification code is valid for exactly 5 minutes.
            </div>
            <div class="footer">
                If you did not request this login or sign-up code, you can safely ignore this message.
            </div>
        </div>
    </body>
    </html>
    """

    if not sender or not settings.SMTP_PASSWORD:
        print("\n" + "="*80)
        print(f"  [SMTP FALLBACK] USER EMAIL: {email}")
        print(f"  [SMTP FALLBACK] YOUR SECURE OTP CODE IS: {otp}")
        print("="*80 + "\n")
        return

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = sender
    msg["To"] = email
    msg.attach(MIMEText(html_content, "html"))

    try:
        if settings.SMTP_PORT == 465:
            server = smtplib.SMTP_SSL(settings.SMTP_HOST, settings.SMTP_PORT)
        else:
            server = smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT)
            server.starttls()
            
        server.login(sender, settings.SMTP_PASSWORD)
        server.sendmail(sender, email, msg.as_string())
        server.quit()
        print(f"[SMTP] OTP email sent successfully to {email}")
    except Exception as e:
        print(f"[SMTP] Failed to send OTP email to {email}: {e}")
