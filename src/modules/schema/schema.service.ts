import type { Pool, RowDataPacket } from "mysql2/promise";
import { logger } from "../../utils/logger.js";

const KNOWN_TABLES = [
  "autoreconnect",
  "playlist",
  "PremiumUserLegacy",
  "PremiumGuildLegacy",
  "setup",
  "language",
  "prefix",
  "ControlButton",
  "BlacklistUser",
  "BlacklistGuild",
  "maintenance",
  "Themes",
  "votes",
  "CommandGlobalUsage",
  "CommandUserUsage",
  "PlayedSongGuild",
  "PlayedSongUser",
  "PlayedSongGlobal",
  "LastFm",
  "TicketSetup",
  "VoteReminders",
  "TopTrack",
  "TopArtist",
  "UserStatistics",
  "TempVoiceChannel",
  "TempVoiceChannelSetting",
  "StatusVoiceChannel",
  "Patreon",
  "Kofi",
  "DjRole",
  "StageControl",
  "GuildChannelCommand",
  "LikedSongs",
  "UserProfile",
  "SessionLogin",
  "GuildStats",
  "GuildTopTrack",
  "GuildTopArtist",
  "AutoplaySetting",
  "GuildDefaultSource",
  "AiChatHistory",
  "HelpdeskDeploy",
  "HelperDeploy",
  "GuildBotProfile",
  "ActivityFeed",
  "GuildFilterMenu",
  "GuildButtonLabel",
  "GuildMusicCard",
  "GuildRecommendationMenu",
  "UserListeningHistory",
  "GuildListeningHistory",
  "Broadcast",
  "MusicTriviaStats",
  "MusicTriviaHistory",
  "MusicTriviaPreferences",
  "SpotifyConnection",
  "SpotifyArtistCache",
  "SpotifyAlbumCache",
  "LikedArtist",
  "LikedAlbum",
] as const;

export interface TableInfo {
  name: string;
  rowCount: number;
  exists: boolean;
}

export interface TableColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
  key: string;
  defaultValue: string | null;
  extra: string;
}

export interface TableDetail {
  name: string;
  exists: boolean;
  rowCount: number;
  columns: TableColumnInfo[];
  sampleKeys: string[];
}

export async function listTables(pool: Pool): Promise<TableInfo[]> {
  const results: TableInfo[] = [];

  for (const table of KNOWN_TABLES) {
    try {
      const [rows] = await pool.execute<RowDataPacket[]>(
        `SELECT COUNT(*) as count FROM \`${table}\``
      );
      results.push({
        name: table,
        rowCount: rows[0]?.count ?? 0,
        exists: true,
      });
    } catch (err: unknown) {
      const e = err as { code?: string };
      if (e.code === "ER_NO_SUCH_TABLE") {
        results.push({ name: table, rowCount: 0, exists: false });
      } else {
        logger.warn(`Error checking table ${table}:`, (err as Error).message);
        results.push({ name: table, rowCount: 0, exists: false });
      }
    }
  }

  return results;
}

export async function getTableDetail(pool: Pool, tableName: string): Promise<TableDetail | null> {
  if (!KNOWN_TABLES.includes(tableName as any)) {
    return null;
  }

  try {
    const [cols] = await pool.execute<RowDataPacket[]>(
      `SHOW COLUMNS FROM \`${tableName}\``
    );

    const columns: TableColumnInfo[] = (cols || []).map((col) => ({
      name: col.Field,
      type: col.Type,
      nullable: col.Null === "YES",
      key: col.Key || "",
      defaultValue: col.Default,
      extra: col.Extra || "",
    }));

    const [countRows] = await pool.execute<RowDataPacket[]>(
      `SELECT COUNT(*) as count FROM \`${tableName}\``
    );
    const rowCount = countRows[0]?.count ?? 0;

    const [sampleRows] = await pool.execute<RowDataPacket[]>(
      `SELECT \`id\` FROM \`${tableName}\` LIMIT 10`
    );
    const sampleKeys = (sampleRows || []).map((r) => r.id as string);

    return {
      name: tableName,
      exists: true,
      rowCount,
      columns,
      sampleKeys,
    };
  } catch (err: unknown) {
    const e = err as { code?: string };
    if (e.code === "ER_NO_SUCH_TABLE") {
      return { name: tableName, exists: false, rowCount: 0, columns: [], sampleKeys: [] };
    }
    throw err;
  }
}
