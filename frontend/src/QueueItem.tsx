import type { Track } from "./types/music.ts"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical, X } from 'lucide-react'

type Props = {
    track: Track
    index: number
    queueId: string
    onRemoveTrack: (queueId: string) => void
}

export default function QueueItem({ track, onRemoveTrack, queueId }: Props) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({
        id: queueId,
    })

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    }

    return (
        <div 
            className="queue-item"
            ref={setNodeRef}
            style={style}
        >
            <span
                title="Drag to re-order"
                {...attributes}
                {...listeners}
                className="drag-handle"
            >
                <GripVertical size={16} />
            </span>

            <div className="queue-item-title">{track.title}</div>

            <button className="queue-remove" title="Remove from queue" onClick={() => onRemoveTrack(queueId)}>
                <X size={16} />
            </button>
        </div>
    )
}