import { useRef, useState, useEffect } from 'react'
import type { Track } from './types/music.ts'
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Menu } from "lucide-react"
import { API_BASE } from './App.tsx'

type Props = {
    currentTrack: Track | null
    onNext: () => void
    onPrev: () => void
    volume: number
    setVolume: (volume: number) => void
    showQueue: boolean
    setShowQueue: (flag: boolean) => void
}

export default function AudioPlayer({ currentTrack, onNext, onPrev, volume, setVolume, showQueue, setShowQueue }: Props) {
    const audioRef = useRef<HTMLAudioElement>(null)

    const [isPlaying, setIsPlaying] = useState(false)
    const [duration, setDuration] = useState(0)
    const [currentTime, setCurrentTime] = useState(0)
    const [previousVolume, setPreviousVolume] = useState(1)

    useEffect(() => {
        if (!audioRef.current) {
            return
        }

        audioRef.current.play()
    }, [currentTrack])

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = volume
        }
    }, [volume])

    if (!currentTrack) {
        return null
    }

    function convertSeconds(totalSeconds: number) {
        const minutes = Math.floor(totalSeconds / 60)
        const seconds = Math.floor(totalSeconds % 60)

        return `${minutes}:${String(seconds).padStart(2, '0')}`
    }

    function handlePlayPause() {
        if (!audioRef.current) {
            return
        }

        if (audioRef.current.paused) {
            audioRef.current.play()
        }
        else {
            audioRef.current.pause()
        }
    }

    function handleSeek(e: React.ChangeEvent<HTMLInputElement>) {
        if (!audioRef.current) {
            return
        }

        const newTime = Number(e.target.value)
        audioRef.current.currentTime = newTime
        setCurrentTime(newTime)
    }

    function handleMuteToggle() {
        if (volume > 0) {
            setPreviousVolume(volume)
            setVolume(0)
        }
        else {
            setVolume(previousVolume)
        }
    }

    function handleVolumeChange(newVolume: number) {
        setVolume(newVolume)

        if (newVolume > 0) {
            setPreviousVolume(newVolume)
        }
    }

    return (
        <div className="audio-player">

            <div className="player-controls">

                <div className="volume-control">
                    <button title="Toggle mute" onClick={handleMuteToggle}>
                        {volume > 0 ? <Volume2 size={20}/> : <VolumeX size={20}/>}
                    </button>

                    <input
                        title="Change volume"
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={volume}
                        onChange={(e) => handleVolumeChange(Number(e.target.value))}
                    />
                </div>

                <div className="transport-controls">
                    <button title="Previous" onClick={onPrev}>
                        <SkipBack size={20}/>
                    </button>

                    <button
                        className="play-button"
                        title={isPlaying ? "Pause" : "Play"}
                        onClick={handlePlayPause}
                    >
                        {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                    </button>

                    <button title="Next" onClick={onNext}>
                        <SkipForward size={20}/>
                    </button>
                </div>

                <button
                    className="queue-button"
                    title="Show/hide queue"
                    onClick={() => setShowQueue(!showQueue)}
                >
                    <Menu size={20} />
                </button>

            </div>

            <div className="seek-section">
                <div>{convertSeconds(currentTime)}</div>

                <input
                    title="Seek"
                    type="range"
                    min={0}
                    max={duration}
                    value={currentTime}
                    onChange={handleSeek}
                />

                <div>{convertSeconds(duration)}</div>
            </div>

            <audio
                ref={audioRef}
                src={
                    API_BASE + `/api/media/` +
                    currentTrack.audio_key.split('/').map(encodeURIComponent).join('/')
                }
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={onNext}
                onTimeUpdate={() =>
                    setCurrentTime(audioRef.current?.currentTime ?? 0)
                }
                onLoadedMetadata={() =>
                    setDuration(audioRef.current?.duration ?? 0)
                }
            />

        </div>
        
    )
}