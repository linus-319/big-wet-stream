import { useEffect, useState } from "react"
import "./index.css"
import type { Album, Artist, Track, LibraryResponse } from "./types/music"
import type { QueueEntry } from './types/queue.ts'
import Sidebar from "./Sidebar.tsx"
import AudioPlayer from "./AudioPlayer.tsx"
import NowPlaying from "./NowPlaying.tsx"
import TrackInfo from "./TrackInfo.tsx"
import QueueView from "./QueueView.tsx"
import { Menu } from 'lucide-react'

export const API_BASE = import.meta.env.VITE_API_URL

function App() {
  const [albums, setAlbums] = useState<Album[]>([])
  const [artists, setArtists] = useState<Artist[]>([])
  const [tracks, setTracks] = useState<Track[]>([])
  const [queue, setQueue] = useState<QueueEntry[]>([])
  const [currentQueueId, setCurrentQueueId] = useState<string | null>(null)
  const [volume, setVolume] = useState(1)
  const [showQueue, setShowQueue] = useState(false)
  const [showLibrary, setShowLibrary] = useState(false)

  const currentTrack = queue.find(item => item.queueId === currentQueueId)?.track ?? null

  useEffect(() => {
    async function loadLibrary() {
      try {
        const res = await fetch(
          `${API_BASE}/api/library`
        )

        const data: LibraryResponse = await res.json()

        setAlbums(data.albums)
        setArtists(data.artists)
        setTracks(data.tracks)
      } catch (err) {
        console.error(err)
      }
    }

    loadLibrary()
  }, [])

  function createQueueItem(track: Track): QueueEntry {
    return {
      queueId: crypto.randomUUID(),
      track,
    }
  }

  function handleSelectTrack(track: Track) {
    const albumTracks = tracks
      .filter(t => t.album_id === track.album_id)
      .sort((a, b) => a.track_number - b.track_number)

    const clickedIndex = albumTracks.findIndex(t => track.id === t.id)

    const newQueue = albumTracks
      .slice(clickedIndex)
      .map(createQueueItem)

    setQueue(newQueue)
    setCurrentQueueId(newQueue[0]?.queueId ?? null)
  }

  function handleNextTrack() {
    setCurrentQueueId(prevId => {
      if (!prevId) return null

      const idx = queue.findIndex(i => i.queueId === prevId)
      return queue[idx + 1]?.queueId ?? prevId
    })
  }


  function handlePreviousTrack() {
    setCurrentQueueId(prevId => {
      if (!prevId) return null

      const idx = queue.findIndex(i => i.queueId === prevId)
      return queue[idx - 1]?.queueId ?? prevId
    })
  }

  function addArtistToQueue(artist: Artist) {
    const artistAlbums = albums.filter(
      album => album.artist_id === artist.id
    )

    const artistQueue = artistAlbums.flatMap(album =>
      tracks
        .filter(track => track.album_id === album.id)
        .sort((a, b) => a.track_number - b.track_number)
        .map(createQueueItem)
    )

    setQueue(prev => {
      const next = [...prev, ...artistQueue]

      if (!currentQueueId && artistQueue.length > 0) {
        setCurrentQueueId(artistQueue[0].queueId)
      }

      return next
    })
  }

  function addAlbumToQueue(album: Album) {

    const albumQueue = tracks
      .filter(track => track.album_id === album.id)
      .sort((a, b) => a.track_number - b.track_number)
      .map(createQueueItem)

    setQueue(prev => {
      const next = [...prev, ...albumQueue]

      if (!currentQueueId && albumQueue.length > 0) {
        setCurrentQueueId(albumQueue[0].queueId)
      }

      return next
    })
  }

  function addTrackToQueue(track: Track) {
    if (!currentQueueId) {
      const item = createQueueItem(track)
      setQueue(prev => [...prev, item])
      setCurrentQueueId(item.queueId)
      return
    }

    setQueue(prev => [...prev, createQueueItem(track)])
  }

  function handleClearQueue() {
    setQueue([])
    setCurrentQueueId(null)
  }

  function removeTrackFromQueue(queueId: string) {
    setQueue(prev => {
      const removedIndex = prev.findIndex(
        item => item.queueId === queueId
      )

      const nextQueue = prev.filter(
        item => item.queueId !== queueId
      )

      if (queueId === currentQueueId) {
        const replacement =
          nextQueue[removedIndex] ??
          nextQueue[removedIndex - 1] ??
          null

        setCurrentQueueId(
          replacement?.queueId ?? null
        )
      }

      return nextQueue
    })
  }

  function shuffleAlbum(album: Album) {
    const albumQueue = tracks
      .filter(track => track.album_id === album.id)
      .map(createQueueItem)

    const shuffled = [...albumQueue]

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))

      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }

    setQueue(shuffled)
    setCurrentQueueId(shuffled[0]?.queueId ?? null)
  }

  function shuffleArtist(artist: Artist) {
    const artistAlbums = albums.filter(
      album => album.artist_id === artist.id
    )

    const artistQueue = artistAlbums.flatMap(album =>
      tracks
        .filter(track => track.album_id === album.id)
        .map(createQueueItem)
    )

    const shuffled = [...artistQueue]

    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))

      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }

    setQueue(shuffled)
    setCurrentQueueId(shuffled[0]?.queueId ?? null)
  }

  function reorderQueue(activeId: string, overId: string) {
    setQueue(prev => {
      const oldIndex = prev.findIndex(
        item => item.queueId === activeId
      )

      const newIndex = prev.findIndex(
        item => item.queueId === overId
      )

      if (oldIndex === -1 || newIndex === -1) {
        return prev
      }

      const updated = [...prev]

      const [moved] = updated.splice(oldIndex, 1)
      updated.splice(newIndex, 0, moved)

      return updated
    })
  }

  return (
    <div className="app">
      <header className="header">
        <button
          className="mobile-library-button"
          title="Open library"
          onClick={() => setShowLibrary(true)}
        >
          <Menu size={24} />
        </button>
        <h1>Big Wet Stream</h1>
      </header>

      <div className="layout">
        <Sidebar
          artists={artists} 
          albums={albums} 
          tracks={tracks}
          onSelectTrack={handleSelectTrack}
          onAddTrackToQueue={addTrackToQueue}
          onAddArtistToQueue={addArtistToQueue}
          onAddAlbumToQueue={addAlbumToQueue}
          onShuffleAlbum={shuffleAlbum}
          onShuffleArtist={shuffleArtist}
          showLibrary={showLibrary}
          onClose={() => setShowLibrary(false)}
        />

        <main className="main-content">
          <div className="now-playing">
            {currentTrack ? (
              <>
                {showQueue && <QueueView 
                  queue={queue}
                  onClearQueue={handleClearQueue}
                  onRemoveTrack={removeTrackFromQueue}
                  onReorderQueue={reorderQueue}
                />}
                <NowPlaying albums={albums} currentTrack={currentTrack} API_BASE={API_BASE} />

                <TrackInfo 
                  artists={artists}
                  albums={albums}
                  currentTrack={currentTrack}
                />
              </>
            ) : (
              <p>Select a track</p>
            )}
          </div>
        </main>
      </div>
      
      <div className="player-container">
        <AudioPlayer 
          currentTrack={currentTrack} 
          onNext={handleNextTrack} 
          onPrev={handlePreviousTrack}
          volume={volume}
          setVolume={setVolume}
          showQueue={showQueue}
          setShowQueue={setShowQueue}
        />
      </div>
    </div>
  )
}

export default App