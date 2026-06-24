// import type { Track } from './types/music.ts'
import type { QueueEntry } from './types/queue.ts'
import QueueItem from './QueueItem.tsx'
import {DndContext, closestCenter } from "@dnd-kit/core"
import type { DragEndEvent } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { Trash2 } from 'lucide-react'

type Props = {
    queue: QueueEntry[],
    onClearQueue: () => void,
    onRemoveTrack: (queueId: string) => void,
    onReorderQueue: (activeId: string, overId: string) => void
}

export default function QueueView({ queue, onClearQueue, onRemoveTrack, onReorderQueue }: Props) {
    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event
        if (!over) return

        if (active.id !== over.id) {
            onReorderQueue(String(active.id), String(over.id))
        }
    }

    return (
        <div className="queue-view">
            <div className="queue-header">
                <h2>Queue</h2>
                <button className="queue-trash" title="Clear queue" onClick={onClearQueue}><Trash2 size={16} /></button>
            </div>
            

            <DndContext
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
            >
                <SortableContext
                    items={queue.map(item => item.queueId)}
                    strategy={verticalListSortingStrategy}
                >
                    {queue.map((queueItem, index) => (
                        <QueueItem 
                            key={`${queueItem.track.id}-${index}`} 
                            index={index}
                            onRemoveTrack={onRemoveTrack}
                            track={queueItem.track}
                            queueId={queueItem.queueId}
                        />
                    ))}
                </ SortableContext>
            </DndContext>
        </div>
    )
}