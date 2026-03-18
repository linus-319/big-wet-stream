from pathlib import Path
import json
from r2_upload import upload_directory
from extract_metadata import metadata
import os
from dotenv import load_dotenv, set_key

load_dotenv()

Path("./metadata").mkdir(exist_ok=True)

metadata_version = 1 + int(os.getenv('METADATA_VERSION'))

with open(f"./metadata/metadata-{metadata_version}.json", "w") as f:
    json.dump(metadata, f, indent=2)

set_key(".env", 'METADATA_VERSION', str(metadata_version))

upload_directory('./metadata/', 'music-dev', 'metadata')

upload_directory('../media/', 'music-dev', 'library')