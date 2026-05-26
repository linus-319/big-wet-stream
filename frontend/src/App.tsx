import { useEffect, useState } from "react"
import "./index.css"

import type { Album, Artist, Track, LibraryResponse } from "./types/music"

import Sidebar from "./Sidebar.tsx"

const API_BASE = 'http://localhost:8787'

function App() {
  const [albums, setAlbums] = useState<Album[]>([])
  const [artists, setArtists] = useState<Artist[]>([])
  const [tracks, setTracks] = useState<Track[]>([])

  useEffect(() => {
    async function loadLibrary() {
      try {
        const res = await fetch(
          `${API_BASE}/api/library`
        )

        const data: LibraryResponse = await res.json()

        // console.log(data)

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
      <h1>Music Library</h1>

      <Sidebar artists={artists} albums={albums} tracks={tracks}/>

      <div className="album-grid">
        {albums.map(album => (
          <div key={album.id} className="album-card">
            {album.cover_key ? (
              <img
                className="album-cover"
                src={`${API_BASE}/api/media/${album.cover_key}`}
                alt={album.title}
              />
            ) : (
              <div className="album-cover-placeholder" />
            )}

            <h2>{album.title}</h2>

            <p>{album.year}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App