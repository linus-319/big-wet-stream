export interface Artist {
  id: string
  name: string
  slug: string
}

export interface Album {
  id: string
  artist_id: string
  title: string
  year: string
  cover_key: string | null
}

export interface Track {
  id: string
  album_id: string
  title: string
  duration: number
  track_number: number
  audio_key: string
}

export interface LibraryResponse {
  artists: Artist[]
  albums: Album[]
  tracks: Track[]
}