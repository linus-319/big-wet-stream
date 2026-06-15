import type { Track, Album } from './types/music.ts'

type Props = {
    albums: Album[]
    currentTrack: Track
    API_BASE: string
}

export default function NowPlaying({ API_BASE, currentTrack, albums }: Props) {
    const coverKey = albums.find((album) => album.id === currentTrack.album_id)?.cover_key

    return (
        <>
            <div className="album-art">
                {coverKey && 
                    <img src={`${API_BASE}/api/media/${coverKey}`}/>
                }
            </div>
        </>
    )
}