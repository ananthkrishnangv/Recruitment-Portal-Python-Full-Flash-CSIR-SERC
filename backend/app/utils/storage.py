
import boto3, os, hashlib
from botocore.client import Config

class Storage:
    def __init__(self):
        self.endpoint = os.environ.get('S3_ENDPOINT', 'http://127.0.0.1:9000')
        self.region = os.environ.get('S3_REGION', 'us-east-1')
        self.bucket = os.environ.get('S3_BUCKET', 'uploads')
        self.public = os.environ.get('S3_PUBLIC_URL', self.endpoint + '/' + self.bucket)
        self.s3 = boto3.client('s3',
            endpoint_url=self.endpoint,
            aws_access_key_id=os.environ.get('S3_KEY','minioadmin'),
            aws_secret_access_key=os.environ.get('S3_SECRET','minioadmin'),
            region_name=self.region,
            config=Config(signature_version='s3v4'))

    def put(self, key: str, body: bytes, content_type: str):
        self.s3.put_object(Bucket=self.bucket, Key=key, Body=body, ContentType=content_type)
        checksum = hashlib.sha256(body).hexdigest()
        return { 'url': f"{self.public}/{key}", 'checksum': checksum }
