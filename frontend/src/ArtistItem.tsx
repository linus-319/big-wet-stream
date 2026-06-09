import type { Artist, Album, Track } from "./types/music.ts"
import { useState } from 'react'
import AlbumItem from "./AlbumItem.tsx"
// import './index.css'

type Props = {
    artist: Artist,
    albums: Album[],
    tracks: Track[],
    onSelectTrack: (track: Track) => void,
}

export default function ArtistItem({ artist, albums, tracks, onSelectTrack }: Props) {
    const [expanded, setExpanded] = useState(false)

    return (
        <div className="artist-item">
            <button onClick={() => setExpanded(!expanded)}>
                {expanded ? "v" : ">"} {artist.name}
            </button>

            {expanded && (
                albums.filter(album => album.artist_id === artist.id).map(album => (
                    <AlbumItem 
                        key={album.id}
                        album={album} 
                        tracks={tracks}
                        onSelectTrack={onSelectTrack}
                    />
                ))
            )}
        </div>
    )
}