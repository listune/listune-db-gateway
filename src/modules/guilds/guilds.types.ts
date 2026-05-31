export interface GuildStats {
  guildId: string;
  listenTimeMs: number;
  tracksPlayed: number;
  updatedAt: number;
}

export interface GuildTopTrackEntry {
  trackId: string;
  name: string;
  trackUrl: string;
  artworkUrl: string | null;
  count: number;
}

export interface GuildTopArtistEntry {
  artistId: string;
  name: string;
  artistUrl: string;
  artworkUrl: string | null;
  count: number;
}

export interface GuildListeningHistoryEntry {
  title: string;
  uri: string;
  author: string;
  thumbnail: string | null;
  length: number;
  playedAt: number;
  userId: string;
  username: string;
  avatarUrl: string | null;
}
