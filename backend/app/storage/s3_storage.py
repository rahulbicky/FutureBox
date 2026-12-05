import uuid
from pathlib import Path
import boto3
from botocore.exceptions import BotoCoreError, ClientError
from werkzeug.utils import secure_filename
from .base import StorageAdapter, StorageError


class S3StorageAdapter(StorageAdapter):
    provider_name = "s3"

    def __init__(self, bucket: str, region: str):
        if not bucket or not region:
            raise StorageError(
                "AWS_S3_BUCKET and AWS_REGION must be configured when STORAGE_PROVIDER=s3."
            )
        self.bucket = bucket
        self.region = region
        # Uses IAM Role on EC2 or standard AWS environment/credential chain
        self.client = boto3.client("s3", region_name=region)

    def save(self, file_bytes: bytes, original_filename: str, content_type: str) -> str:
        safe_name = secure_filename(original_filename) or "attachment"
        ext = Path(safe_name).suffix.lower()
        key = f"capsules/{uuid.uuid4().hex}{ext}"
        try:
            self.client.put_object(
                Bucket=self.bucket,
                Key=key,
                Body=file_bytes,
                ContentType=content_type or "application/octet-stream",
                ServerSideEncryption="AES256",
            )
        except (BotoCoreError, ClientError) as exc:
            raise StorageError(f"AWS S3 upload failed: {exc}") from exc
        return key

    def get_download_response(
        self, key: str, original_filename: str, content_type: str, download: bool = False
    ) -> dict:
        disposition = (
            f'attachment; filename="{secure_filename(original_filename) or "attachment"}"'
            if download
            else "inline"
        )
        try:
            url = self.client.generate_presigned_url(
                "get_object",
                Params={
                    "Bucket": self.bucket,
                    "Key": key,
                    "ResponseContentDisposition": disposition,
                    "ResponseContentType": content_type or "application/octet-stream",
                },
                ExpiresIn=120,
            )
        except (BotoCoreError, ClientError) as exc:
            raise StorageError(f"AWS S3 signed URL generation failed: {exc}") from exc
        return {"signed_url": url, "expires_in": 120, "provider": "s3"}

    def delete(self, key: str) -> None:
        if not key:
            return
        try:
            self.client.delete_object(Bucket=self.bucket, Key=key)
        except (BotoCoreError, ClientError) as exc:
            raise StorageError(f"AWS S3 delete failed: {exc}") from exc
