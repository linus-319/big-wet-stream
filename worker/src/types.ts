export interface Metadata {
    artists: Record<string, Artist>;
    albums: Record<string, Album>;
    tracks: Record<string, Track>;
}

export interface Artist {
    id: string;
    name: string;
    slug: string;
}

export interface Album {
    id: string;
    artistId: string;
    title: string;
    year: string;
    coverKey: string;
}

export interface Track {
    id: string;
    albumId: string;
    title: string;
    duration: number;
    trackNumber: string;
    audioKey: string;
}