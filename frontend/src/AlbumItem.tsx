import type { Album, Track } from './types/music.ts'
import { useState } from 'react'
import TrackItem from "./TrackItem.tsx"

type Props = {
    album: Album,
    tracks: Track[]
}

export default function AlbumItem({ album, tracks }: Props) {
    const [expanded, setExpanded] = useState(false)


    return (
        <div className='album-item'>
            <button onClick={() => setExpanded(!expanded)}>
                {expanded ? "v" : ">"} {album.title}
            </button>

            {expanded && (
                tracks
                    .filter(track => track.album_id === album.id)
                    .sort((a, b) => a.track_number - b.track_number)
                    .map(track => (
                        <TrackItem key={track.id} track={track} />
                ))
            )}
        </div>
    )
}