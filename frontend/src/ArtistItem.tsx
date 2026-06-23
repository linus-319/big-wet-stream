import type { Artist, Album, Track } from "./types/music.ts"
import { useState } from 'react'
import AlbumItem from "./AlbumItem.tsx"
import { Shuffle, Plus } from 'lucide-react'

type Props = {
    artist: Artist,
    albums: Album[],
    tracks: Track[],
    onSelectTrack: (track: Track) => void,
    onAddTrackToQueue: (track: Track) => void,
    onAddArtistToQueue: (artist: Artist) => void,
    onAddAlbumToQueue: (album: Album) => void,
    onShuffleAlbum: (album: Album) => void,
    onShuffleArtist: (artist: Artist) => void,
}

export default function ArtistItem({ artist, albums, tracks, onSelectTrack, onAddTrackToQueue, onAddArtistToQueue, onAddAlbumToQueue, onShuffleAlbum, onShuffleArtist }: Props) {
    const [expanded, setExpanded] = useState(false)

    function handleAddArtistToQueue() {
        onAddArtistToQueue(artist)
    }

    function handleShuffleArtist() {
        onShuffleArtist(artist)
    }

    return (
        <div className="artist-item">
            <div className="sidebar-header">
                <button 
                    className="artist-item-button"
                    title={expanded ? "Collapse artist" : "Expand artist"} 
                    onClick={() => setExpanded(!expanded)}
                >
                    {expanded ? "▼" : "▶"} {artist.name}
                </button>
                <div className='sidebar-buttons'>
                    <button title="Add artist to queue" onClick={handleAddArtistToQueue}>
                        <Plus size={16} />
                    </button>
                    <button title="Shuffle artist" onClick={handleShuffleArtist}>
                        <Shuffle size={16} />
                    </button>
                </div>
            </div>

            {expanded && (
                albums.filter(album => album.artist_id === artist.id).map(album => (
                    <AlbumItem 
                        key={album.id}
                        album={album} 
                        tracks={tracks}
                        onSelectTrack={onSelectTrack}
                        onAddTrackToQueue={onAddTrackToQueue}
                        onAddAlbumToQueue={onAddAlbumToQueue}
                        onShuffleAlbum={onShuffleAlbum}
                    />
                ))
            )}
        </div>
    )
}