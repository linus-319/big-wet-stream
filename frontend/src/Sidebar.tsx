import type { Artist, Album, Track } from "./types/music.ts"
import ArtistItem from "./ArtistItem.tsx"

type SidebarProps = {
    artists: Artist[],
    albums: Album[],
    tracks: Track[]
}

export default function Sidebar({ artists, albums, tracks } : SidebarProps) {
    return (
        <div className="sidebar">
            {artists.map(artist => (
                <ArtistItem key={artist.id} artist={artist} albums={albums} tracks={tracks}/>
            ))}
        </div>
    )
}