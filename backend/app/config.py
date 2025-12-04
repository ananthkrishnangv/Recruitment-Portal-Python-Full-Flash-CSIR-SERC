
import os
class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'change-me')
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL', 'postgresql://serc_user:password@localhost:5432/serc_recruit')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    MAIL_SERVER = os.environ.get('SMTP_HOST', 'localhost')
    MAIL_PORT = int(os.environ.get('SMTP_PORT', 25))
    MAIL_DEFAULT_SENDER = os.environ.get('SMTP_FROM', 'no-reply@serc.res.in')
    S3_ENDPOINT = os.environ.get('S3_ENDPOINT', 'http://127.0.0.1:9000')
    S3_REGION = os.environ.get('S3_REGION', 'us-east-1')
    S3_KEY = os.environ.get('S3_KEY', 'minioadmin')
    S3_SECRET = os.environ.get('S3_SECRET', 'minioadmin')
    S3_BUCKET = os.environ.get('S3_BUCKET', 'uploads')
    S3_PUBLIC_URL = os.environ.get('S3_PUBLIC_URL', 'http://127.0.0.1:9000/uploads')
    WEB_ORIGIN = os.environ.get('WEB_ORIGIN', 'http://localhost:5173')
