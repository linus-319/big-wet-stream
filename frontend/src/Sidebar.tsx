import type { Artist, Album, Track } from "./types/music.ts"
import ArtistItem from "./ArtistItem.tsx"
// import './index.css'

type SidebarProps = {
    artists: Artist[],
    albums: Album[],
    tracks: Track[],
    onSelectTrack: (track: Track) => void,
}

export default function Sidebar({ artists, albums, tracks, onSelectTrack } : SidebarProps) {
    return (
        <div className="sidebar">
            {artists.map(artist => (
                <ArtistItem 
                    key={artist.id} 
                    artist={artist} 
                    albums={albums} 
                    tracks={tracks} 
                    onSelectTrack={onSelectTrack}
                />
            ))}
        </div>
    )
}