from pathlib import Path
import json
import os
from dotenv import load_dotenv, set_key

load_dotenv()

def write_metadata(metadata):
    Path("./metadata").mkdir(exist_ok=True)

    metadata_version = 1 + int(os.getenv("METADATA_VERSION", "0"))

    metadata_path = Path(
        f"./metadata/metadata-{metadata_version}.json"
    )

    with open(metadata_path, "w") as f:
        json.dump(metadata, f, indent=2)

    set_key(".env", "METADATA_VERSION", str(metadata_version))

    print(f"✅ Wrote metadata: {metadata_path}")

    return metadata_path