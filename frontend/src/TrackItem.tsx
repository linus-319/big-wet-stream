import type { Track } from "./types/music.ts"
import { Plus } from 'lucide-react'

type Props = {
    track: Track,
    onSelectTrack: (track: Track) => void,
    onAddTrackToQueue: (track: Track) => void,
}

export default function TrackItem({ track, onSelectTrack, onAddTrackToQueue }: Props) {
    function handleSelectTrack() {
        onSelectTrack(track)
    }

    function handleAddToQueue() {
        onAddTrackToQueue(track)
    }

    return (
        <div className="track-item">
            <div className='sidebar-header'>
                <button 
                    className="track-item-button" 
                    title="Play album from here" 
                    onClick={handleSelectTrack}
                >
                    {track.track_number}. {track.title}
                </button>
                <div className='sidebar-buttons'>
                    <button className='add-track-button' title="Add track to queue" onClick={handleAddToQueue}>
                        <Plus size={16} />
                    </button>
                </div>
            </div>
        </div>
    )
}