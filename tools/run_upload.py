from pathlib import Path
import os

from extract_metadata import metadata
from upload_from_metadata import upload_from_metadata
from write_metadata import write_metadata
from r2_upload import upload_file_to_r2, get_r2_client

if __name__ == "__main__":
    print("Loading upload job...")

    local_root = os.getenv("LOCAL_DIRECTORY")
    bucket = os.getenv("R2_BUCKET_NAME")

    if not local_root:
        raise ValueError("LOCAL_DIRECTORY not set")

    if not bucket:
        raise ValueError("R2_BUCKET_NAME not set")

    # Upload media
    upload_from_metadata(metadata, local_root)

    # Write metadata file
    metadata_path = write_metadata(metadata)

    # Upload metadata JSON
    s3 = get_r2_client()

    metadata_key = f"metadata/{metadata_path.name}"

    print(f"\n☁️ Uploading metadata: {metadata_key}")

    upload_file_to_r2(
        s3,
        str(metadata_path),
        bucket,
        metadata_key
    )

    print("\n🎉 Full upload complete")