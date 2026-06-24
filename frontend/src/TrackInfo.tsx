import type { Artist, Track, Album } from './types/music.ts'
// import type { QueueEntry } from './types/queue.ts'

type Props = {
    artists: Artist[]
    albums: Album[]
    currentTrack: Track
}

export default function TrackInfo({ artists, albums, currentTrack }: Props) {
    const album = (albums.find((album) => album.id === currentTrack.album_id))?.title
    const artist = artists.find((artist) => artist.id === ((albums.find((album) => album.id === currentTrack.album_id))?.artist_id))?.name

    return (
        <div className="track-info">
            <h2>{currentTrack.title}</h2>
            <div>{album}</div>
            <div>{artist}</div>
        </div>
    )
}