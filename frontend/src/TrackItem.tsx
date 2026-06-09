import type { Track } from "./types/music.ts"

type Props = {
    track: Track,
    onSelectTrack: (track: Track) => void,
}

export default function TrackItem({ track, onSelectTrack }: Props) {
    function handleSelectTrack() {
        onSelectTrack(track)
    }

    return (
        <div className="track-item">
            <button onClick={handleSelectTrack}>
                {track.track_number}. {track.title}
            </button>
        </div>
    )
}