import type { Artist, Album, Track } from "./types/music.ts"
import ArtistItem from "./ArtistItem.tsx"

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
}

export default function Sidebar({ artists, albums, tracks, onSelectTrack, onAddTrackToQueue, onAddArtistToQueue, onAddAlbumToQueue, onShuffleAlbum, onShuffleArtist } : SidebarProps) {
    return (
        <div className="sidebar">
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