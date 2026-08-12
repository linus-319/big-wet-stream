import type { Artist, Album, Track } from "./types/music.ts"
import ArtistItem from "./ArtistItem.tsx"
import { X } from "lucide-react"

type SidebarProps = {
    artists: Artist[],
    albums: Album[],
    tracks: Track[],
    onSelectTrack: (track: Track) => void,
    onAddTrackToQueue: (track: Track) => void,
    onAddArtistToQueue: (artist: Artist) => void,
    onAddAlbumToQueue: (album: Album) => void,
    onShuffleAlbum: (album: Album) => void,
    onShuffleArtist: (artist: Artist) => void,
    showLibrary: boolean,
    onClose: () => void,
}

export default function Sidebar({ artists, albums, tracks, onSelectTrack, onAddTrackToQueue, onAddArtistToQueue, onAddAlbumToQueue, onShuffleAlbum, onShuffleArtist, showLibrary, onClose } : SidebarProps) {
    return (
        <div className={`sidebar ${showLibrary ? "sidebar-open" : ""}`}>
            <button 
                className="mobile-library-close" 
                title="Close library" 
                onClick={onClose}
            > 
                <X size={24} /> 
            </button>
            {artists.map(artist => (
                <ArtistItem
                    key={artist.id} 
                    artist={artist} 
                    albums={albums} 
                    tracks={tracks} 
                    onSelectTrack={onSelectTrack}
                    onAddTrackToQueue={onAddTrackToQueue}
                    onAddArtistToQueue={onAddArtistToQueue}
                    onAddAlbumToQueue={onAddAlbumToQueue}
                    onShuffleAlbum={onShuffleAlbum}
                    onShuffleArtist={onShuffleArtist}

                />
            ))}
        </div>
    )
}