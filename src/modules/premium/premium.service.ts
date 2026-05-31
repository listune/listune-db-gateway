import type { Pool } from "mysql2/promise";
import { getQuickDBValue } from "../../db/mysql.js";
import type { PremiumUserStatus } from "./premium.types.js";

export async function getUserPremium(pool: Pool, userId: string): Promise<PremiumUserStatus> {
  const legacy = await getQuickDBValue<any>(pool, "PremiumUserLegacy", userId);
  if (legacy?.isPremium) {
    return {
      userId,
      isPremium: true,
      plan: legacy.plan ?? "Premium",
      expiresAt: legacy.expiresAt ?? null,
      source: "legacy",
    };
  }

  const patreon = await getQuickDBValue<any>(pool, "Patreon", userId);
  if (patreon?.isUserPremium) {
    return {
      userId,
      isPremium: true,
      plan: patreon.plan ?? "Patreon",
      expiresAt: patreon.expiresAt ?? null,
      source: "patreon",
    };
  }

  const kofi = await getQuickDBValue<any>(pool, "Kofi", userId);
  if (kofi?.isUserPremium) {
    return {
      userId,
      isPremium: true,
      plan: kofi.tierName ?? "Ko-fi",
      expiresAt: kofi.expiresAt ?? null,
      source: "kofi",
    };
  }

  return {
    userId,
    isPremium: false,
    plan: "Free",
    expiresAt: null,
    source: "none",
  };
}
