import type { Album, Track } from './types/music.ts'
import { useState } from 'react'
import TrackItem from "./TrackItem.tsx"
import { Shuffle, Plus } from 'lucide-react'

type Props = {
    album: Album,
    tracks: Track[],
    onSelectTrack: (track: Track) => void,
    onAddTrackToQueue: (track: Track) => void,
    onAddAlbumToQueue: (album: Album) => void,
    onShuffleAlbum: (album: Album) => void,
}

export default function AlbumItem({ album, tracks, onSelectTrack, onAddTrackToQueue, onAddAlbumToQueue, onShuffleAlbum }: Props) {
    const [expanded, setExpanded] = useState(false)

    function handleAddAlbumToQueue() {
        onAddAlbumToQueue(album)
    }

    function handleShuffleAlbum() {
        onShuffleAlbum(album)
    }

    return (
        <div className='album-item'>
            <div className="sidebar-header">
                <button 
                    className="album-item-button"
                    title={expanded ? "Collapse album" : "Expand album"} 
                    onClick={() => setExpanded(!expanded)}
                >
                    {expanded ? "▼" : "▶"} {album.title}
                </button>
                <div className="sidebar-buttons">
                    <button title="Add album to queue" onClick={handleAddAlbumToQueue}>
                        <Plus size={16} />
                    </button>
                    <button title="Shuffle album" onClick={handleShuffleAlbum}>
                        <Shuffle size={16}/>
                    </button>
                </div>
            </div>

            {expanded && (
                tracks
                    .filter(track => track.album_id === album.id)
                    .sort((a, b) => a.track_number - b.track_number)
                    .map(track => (
                        <TrackItem 
                            key={track.id} 
                            track={track} 
                            onSelectTrack={onSelectTrack}
                            onAddTrackToQueue={onAddTrackToQueue}
                        />
                ))
            )}
        </div>
    )
}