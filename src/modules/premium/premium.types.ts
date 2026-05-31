export interface PremiumUserStatus {
  userId: string;
  isPremium: boolean;
  plan: string;
  expiresAt: number | "lifetime" | null;
  source: "legacy" | "patreon" | "kofi" | "none";
}
