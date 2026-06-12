import type { Track } from "./types/music.ts"

type Props = {
    currentTrack: Track | null
}

export default function AudioPlayer({ currentTrack }: Props) {
    if (!currentTrack) {
        return null
    }

    // console.log("currentTrack.audio_key:", currentTrack.audio_key)

    return (
        <audio 
            src={
                `http://localhost:8787/api/media/` +
                currentTrack.audio_key.split('/').map(encodeURIComponent).join('/')
            }
            controls
            autoPlay
        />
    )
}