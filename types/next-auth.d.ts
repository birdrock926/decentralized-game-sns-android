import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string; // "USER", "ADMIN", or "MODERATOR"
      isBanned: boolean;
      isPremium: boolean;
      premiumUntil: Date | null;
      reviewColor: string | null;
      hideAds: boolean;
      steamProfileUrl?: string | null;
      showSteamProfile?: boolean;
    } & DefaultSession["user"];
  }
}
