export interface LikedSongEntry {
  title: string;
  uri: string;
  author: string;
  thumbnail: string | null;
  length: number;
  likedAt: number;
}

export interface LikedArtistEntry {
  spotifyArtistId: string;
  name: string;
  imageUrl: string | null;
  externalUrl: string | null;
  likedAt: number;
}

export interface LikedAlbumEntry {
  spotifyAlbumId: string;
  name: string;
  artistName: string;
  imageUrl: string | null;
  releaseDate: string | null;
  externalUrl: string | null;
  likedAt: number;
}
