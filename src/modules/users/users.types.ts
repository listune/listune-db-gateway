export interface UserProfile {
  userId: string;
  firstLogin: number;
  lastLogin: number;
  loginCount: number;
}

export interface PlayedSongUser {
  userId: string;
  username: string;
  displayname: string;
  totalSongsPlayed: number;
  avatarURL: string;
  listenTimeMs?: number;
}

export interface TopTrackEntry {
  name: string;
  count: number;
  artworkUrl?: string | null;
  trackUrl?: string | null;
}

export interface TopArtistEntry {
  name: string;
  count: number;
  artworkUrl?: string | null;
  artistUrl?: string | null;
}

export interface UserStatsResponse {
  userId: string;
  username: string | null;
  displayName: string | null;
  avatarURL: string | null;
  totalSongsPlayed: number;
  listenTimeMs: number;
  topTracks: TopTrackEntry[];
  topArtists: TopArtistEntry[];
  memberSince?: string | null;
}

export interface UserListeningHistoryEntry {
  title: string;
  uri: string;
  author: string;
  thumbnail: string | null;
  length: number;
  playedAt: number;
}
