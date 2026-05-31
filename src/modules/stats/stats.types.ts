export interface GlobalStats {
  globalListenTimeMs: number;
  globalTracksPlayed: number;
  totalGuilds: number;
  topGuilds: GuildStatsEntry[];
  topTracks: GlobalTrackEntry[];
  topArtists: GlobalArtistEntry[];
}

export interface GuildStatsEntry {
  guildId: string;
  tracksPlayed: number;
  listenTimeMs: number;
}

export interface GlobalTrackEntry {
  trackId: string;
  name: string;
  trackUrl: string | null;
  artworkUrl: string | null;
  count: number;
}

export interface GlobalArtistEntry {
  artistId: string;
  name: string;
  artistUrl: string | null;
  artworkUrl: string | null;
  count: number;
}
