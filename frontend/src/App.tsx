import { useEffect, useState } from "react"
import "./index.css"
import type { Album, Artist, Track, LibraryResponse } from "./types/music"
import Sidebar from "./Sidebar.tsx"
import AudioPlayer from "./AudioPlayer.tsx"
import NowPlaying from "./NowPlaying.tsx"
import TrackInfo from "./TrackInfo.tsx"

const API_BASE = 'http://localhost:8787'

function App() {
  const [albums, setAlbums] = useState<Album[]>([])
  const [artists, setArtists] = useState<Artist[]>([])
  const [tracks, setTracks] = useState<Track[]>([])

  const [currentTrack, setCurrentTrack] = useState<Track|null>(null)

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

  return (
    <div className="app">
      <header className="header">
        <h1>Big Wet Stream</h1>
      </header>

      <div className="layout">
        <Sidebar
          artists={artists} 
          albums={albums} 
          tracks={tracks}
          onSelectTrack={setCurrentTrack}
        />

        <main className="main-content">
          <div className="now-playing">
            {currentTrack ? (
              <>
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
        <AudioPlayer currentTrack={currentTrack}/>
      </div>
    </div>
  )
}

export default App