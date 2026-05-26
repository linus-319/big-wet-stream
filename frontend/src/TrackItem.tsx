import type { Track } from "./types/music.ts"

type Props = {
    track: Track
}

export default function TrackItem({ track }: Props) {
    function handleClick() {
        console.log("Playing track:", track.title)
    }

    return (
        <div className="track-item">
            <button onClick={handleClick}>
                {track.track_number}. {track.title}
            </button>
        </div>
    )
}