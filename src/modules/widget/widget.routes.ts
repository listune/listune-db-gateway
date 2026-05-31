import { Hono } from "hono";
import type { Pool } from "mysql2/promise";
import { getQuickDBValue } from "../../db/mysql.js";
import { success, error } from "../../utils/response.js";
import { snowflakeSchema } from "../../utils/pagination.js";
import { getUserPremium } from "../premium/premium.service.js";
import { getUserProfile } from "../users/users.service.js";

export function createWidgetRoutes(pool: Pool) {
  const router = new Hono();

  router.get("/users/:userId", async (c) => {
    const userId = c.req.param("userId");
    const parsed = snowflakeSchema.safeParse(userId);
    if (!parsed.success) {
      return error(c, "INVALID_USER_ID", "Invalid Discord user ID format.", 400);
    }

    const uid = parsed.data;

    const [played, likedSongs, playlists, premium, profile] = await Promise.all([
      getQuickDBValue<any>(pool, "PlayedSongUser", uid),
      getQuickDBValue<any>(pool, "LikedSongs", uid),
      countUserPlaylists(pool, uid),
      getUserPremium(pool, uid),
      getUserProfile(pool, uid),
    ]);

    const listenTimeMs = played?.listenTimeMs ?? 0;
    const listenTimeFormatted = formatListenTime(listenTimeMs);

    return success(c, {
      userId: uid,
      displayName: played?.displayname ?? played?.username ?? null,
      avatarURL: played?.avatarURL ?? null,
      tracksPlayed: played?.totalSongsPlayed ?? 0,
      listenTime: listenTimeFormatted,
      listenTimeMs,
      likedSongs: likedSongs?.tracks?.length ?? 0,
      totalPlaylists: playlists,
      premiumStatus: premium.isPremium ? premium.plan : "Free",
      memberSince: profile?.firstLogin ? new Date(profile.firstLogin).toISOString() : null,
    });
  });

  return router;
}

async function countUserPlaylists(pool: Pool, userId: string): Promise<number> {
  try {
    const [rows] = await (pool as any).execute(
      `SELECT COUNT(*) as total FROM \`playlist\` WHERE JSON_EXTRACT(\`json\`, '$.owner') = ?`,
      [userId]
    );
    return rows[0]?.total ?? 0;
  } catch {
    return 0;
  }
}

function formatListenTime(ms: number): string {
  if (ms <= 0) return "0h";

  const hours = Math.floor(ms / 3_600_000);
  const minutes = Math.floor((ms % 3_600_000) / 60_000);

  if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h`;
  return `${minutes}m`;
}
