from pathlib import Path
import boto3
from botocore.exceptions import ClientError
import os
import mimetypes
from dotenv import load_dotenv

load_dotenv()

R2_ACCOUNT_ID = os.getenv("R2_ACCOUNT_ID")  
R2_ACCESS_KEY_ID = os.getenv("R2_ACCESS_KEY_ID")  
R2_ACCESS_KEY_SECRET = os.getenv("R2_ACCESS_KEY_SECRET") 
R2_BUCKET_NAME = os.getenv("R2_BUCKET_NAME") 

LOCAL_DIRECTORY = os.getenv("LOCAL_DIRECTORY")

def get_r2_client():
    endpoint_url = f'https://{R2_ACCOUNT_ID}.r2.cloudflarestorage.com'

    s3_client = boto3.client(
        's3',
        endpoint_url=endpoint_url,
        aws_access_key_id=R2_ACCESS_KEY_ID,
        aws_secret_access_key=R2_ACCESS_KEY_SECRET,
        region_name='auto'
    )

    return s3_client


def upload_file_to_r2(s3_client, local_file_path, bucket_name, s3_key):
    try:
        content_type, _ = mimetypes.guess_type(local_file_path)
        extra_args = {}

        if content_type:
            extra_args['ContentType'] = content_type

        s3_client.upload_file(
            local_file_path,
            bucket_name,
            s3_key,
            ExtraArgs=extra_args
        )

        print(f'Uploaded: {local_file_path} -> {s3_key}')
        return True
    
    except ClientError as e:
        print(f'Error uploading {local_file_path}: {e}')
        return False
    except Exception as e:
        print(f'Unexpected error uploading {local_file_path}: {e}')
        return False
    

def upload_directory(local_dir, bucket_name, s3_prefix=""):
    s3_client = get_r2_client()
    
    local_path = Path(local_dir)
    
    if not local_path.exists():
        print(f"Error: Directory '{local_dir}' does not exist.")
        return
    
    if not local_path.is_dir():
        print(f"Error: '{local_dir}' is not a directory.")
        return
    
    allowed_file_types = ['.mp3', '.jpg', '.json']
    files = [f for f in local_path.rglob('*') if f.is_file() and f.suffix in allowed_file_types]
    
    if not files:
        print(f"No files found in '{local_dir}'")
        return
    
    print(f"\nFound {len(files)} file(s) to upload to '{bucket_name}'")
    print("-" * 60)
    
    success_count = 0
    fail_count = 0
    
    for file_path in files:
        # Calculate relative path from the local directory
        relative_path = file_path.relative_to(local_path)
        
        # Construct S3 key (path in bucket)
        if s3_prefix:
            s3_key = f"{s3_prefix.rstrip('/')}/{relative_path}"
        else:
            s3_key = str(relative_path)
        
        # Convert Windows paths to forward slashes for S3
        s3_key = s3_key.replace('\\', '/')
        
        # Upload the file
        if upload_file_to_r2(s3_client, str(file_path), bucket_name, s3_key):
            success_count += 1
        else:
            fail_count += 1
    
    print("-" * 60)
    print(f"\nUpload complete!")
    print(f"Successful: {success_count}")
    print(f"Failed: {fail_count}")    

def main():
    print("=" * 60)
    print("Cloudflare R2 File Uploader")
    print("=" * 60)
    
    upload_directory(LOCAL_DIRECTORY, R2_BUCKET_NAME, '/library')  


if __name__ == "__main__":
    main()


