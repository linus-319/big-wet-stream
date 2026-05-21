import os
from pathlib import Path
from r2_upload import upload_file_to_r2, get_r2_client

def upload_from_metadata(metadata, local_root: str):
    print("Starting metadata upload...")
    print(f"Tracks: {len(metadata['tracks'])}")
    print(f"Albums: {len(metadata['albums'])}")

    s3 = get_r2_client()
    bucket = os.getenv("R2_BUCKET_NAME")

    if not bucket:
        raise ValueError("R2_BUCKET_NAME not set")

    local_root = Path(local_root)

    # Upload tracks
    print("\n🎵 Uploading tracks...")

    success = 0
    failed = 0

    for i, track in enumerate(metadata["tracks"], 1):
        local_path = Path(track["path"])

        print(f"[{i}/{len(metadata['tracks'])}] {track['title']}")

        ok = upload_file_to_r2(
            s3,
            str(local_path),
            bucket,
            track["audio_key"]
        )

        if ok:
            success += 1
        else:
            failed += 1

    print(f"\nTracks done: {success} success / {failed} failed")

    # -------------------
    # Upload covers
    # -------------------
    print("\nUploading covers...")

    cover_success = 0
    cover_failed = 0
    cover_missing = 0

    for i, album in enumerate(metadata["albums"], 1):
        if not album["cover_key"]:
            continue

        local_cover_path = Path(album["cover_path"])

        print(f"[{i}/{len(metadata['albums'])}] {album['title']}")

        if not local_cover_path.exists():
            print(f"Missing cover file: {local_cover_path}")
            cover_missing += 1
            continue

        ok = upload_file_to_r2(
            s3,
            str(local_cover_path),
            bucket,
            album["cover_key"]
        )

        if ok:
            cover_success += 1
        else:
            cover_failed += 1

    print("\nCover summary:")
    print(f"  success: {cover_success}")
    print(f"  failed: {cover_failed}")
    print(f"  missing: {cover_missing}")

    print("\nUpload complete")