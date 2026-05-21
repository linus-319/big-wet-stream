from pathlib import Path
from mutagen.easyid3 import EasyID3
from mutagen.mp3 import MP3
import os
from dotenv import load_dotenv
from utils import slugify

load_dotenv()


def find_cover(album_dir: Path):
    for f in album_dir.iterdir():
        if f.name.lower() in {
            "cover.jpg", "cover.png",
            "folder.jpg", "folder.png",
            "artwork.jpg", "artwork.png",
        }:
            return f
    return None

def extract_metadata_from_mp3(file_path: Path):
    mp3_file = MP3(file_path, ID3=EasyID3)

    if 'title' not in mp3_file:
        mp3_file['title'] = file_path.stem
        mp3_file.save()

    return {
        'title': mp3_file.get('title', ['Unknown'])[0],
        'artist': mp3_file.get('artist', ['Unknown'])[0],
        'album': mp3_file.get('album', ['Unknown'])[0],
        'track_number': mp3_file.get('tracknumber', [""])[0],
        'release_year': mp3_file.get('date', [""])[0],
        'duration': mp3_file.info.length if mp3_file.info else None,
        'path': str(file_path),
        'relative_path': str(file_path.relative_to(Path(os.getenv("LOCAL_DIRECTORY"))))
    }

def parse_track_number(track_str):
    if not track_str:
        return 0

    try:
        return int(track_str.split("/")[0])
    except ValueError:
        return 0

def scan_library(root: Path):
    return [extract_metadata_from_mp3(p) for p in root.rglob("*.mp3")]

def normalize(tracks):
    artists = []
    albums = []
    tracks_out = []

    artist_id_map = {}
    album_id_map = {}

    artist_counter = 1
    album_counter = 1
    track_counter = 1

    for t in tracks:
        artist_name = t["artist"]
        album_title = t["album"]

        artist_slug = slugify(artist_name)
        album_slug = slugify(album_title)

        # Artist
        if artist_name not in artist_id_map:
            artist_id = f"artist_{artist_counter}"
            artist_counter += 1

            artist_id_map[artist_name] = artist_id
            artists.append({
                "id": artist_id,
                "name": artist_name,
                "slug": artist_slug,
            })

        artist_id = artist_id_map[artist_name]

        # Album
        album_key = (artist_name, album_title)
        if album_key not in album_id_map:
            album_id = f"album_{album_counter}"
            album_counter += 1
            album_id_map[album_key] = album_id

            album_dir = Path(t["path"]).parent
            cover = find_cover(album_dir)

            cover_key = (
                f"library/{artist_slug}/{album_slug}/{cover.name}"
                if cover else None
            )

            albums.append({
                "id": album_id,
                "artist_id": artist_id,
                "title": album_title,
                "year": t["release_year"],
                "cover_key": cover_key,
                "cover_path": str(cover) if cover else None,
            })

        album_id = album_id_map[album_key]

        # Track
        track_id = f"track_{track_counter}"
        track_counter += 1

        audio_key = (
            f"library/{artist_slug}/{album_slug}/{Path(t['path']).name}"
        )

        tracks_out.append({
            "id": track_id,
            "album_id": album_id,
            "title": t["title"],
            "duration": t["duration"],
            "track_number": parse_track_number(t["track_number"]),
            "audio_key": audio_key,
            "path": t["path"],
            "relative_path": t["relative_path"],
        })

    return {
        "artists": artists,
        "albums": albums,
        "tracks": tracks_out,
    }

root_music_library = Path(os.getenv('LOCAL_DIRECTORY'))

raw_tracks = scan_library(root_music_library) 
print(f"Found {len(raw_tracks)} tracks")
metadata = normalize(raw_tracks) 

