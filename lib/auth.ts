import type { NextRequest } from "next/server";
import { NextAuthOptions } from "next-auth";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import GoogleProvider from "next-auth/providers/google";
import DiscordProvider from "next-auth/providers/discord";
import LineProvider from "next-auth/providers/line";
import SteamProvider from "next-auth-steam";
import { prisma } from "@/lib/prisma";

// Validate environment variables
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
const discordClientId = process.env.DISCORD_CLIENT_ID;
const discordClientSecret = process.env.DISCORD_CLIENT_SECRET;
const lineClientId = process.env.LINE_CLIENT_ID;
const lineClientSecret = process.env.LINE_CLIENT_SECRET;
const steamSecret = process.env.STEAM_SECRET;

if (!googleClientId || !googleClientSecret) {
  console.warn('[auth] Google OAuth credentials are not configured. Google login will not work.');
  console.warn('   Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your .env file.');
}

if (!discordClientId || !discordClientSecret) {
  console.warn('[auth] Discord OAuth credentials are not configured. Discord login will not work.');
  console.warn('   Please set DISCORD_CLIENT_ID and DISCORD_CLIENT_SECRET in your .env file.');
}

if (!lineClientId || !lineClientSecret) {
  console.warn('[auth] LINE OAuth credentials are not configured. LINE login will not work.');
  console.warn('   Please set LINE_CLIENT_ID and LINE_CLIENT_SECRET in your .env file.');
}

if (!steamSecret) {
  console.warn('[auth] Steam OpenID credential (STEAM_SECRET) is not configured. Steam login will not work.');
}

if (steamSecret && !process.env.NEXTAUTH_URL) {
  console.warn('[auth] NEXTAUTH_URL is not configured. Steam login will not work without it.');
}

export const buildAuthOptions = (request?: NextRequest): NextAuthOptions => ({
  adapter: PrismaAdapter(prisma),
  providers: [
    googleClientId && googleClientSecret
      ? GoogleProvider({
          clientId: googleClientId,
          clientSecret: googleClientSecret,
        })
      : null,
    discordClientId && discordClientSecret
      ? DiscordProvider({
          clientId: discordClientId,
          clientSecret: discordClientSecret,
        })
      : null,
    lineClientId && lineClientSecret
      ? LineProvider({
          clientId: lineClientId,
          clientSecret: lineClientSecret,
        })
      : null,
    steamSecret && process.env.NEXTAUTH_URL
      ? SteamProvider(
          request ?? ({ url: process.env.NEXTAUTH_URL } as any),
          {
            clientSecret: steamSecret,
            callbackUrl: `${process.env.NEXTAUTH_URL}/api/auth/callback`,
          }
        )
      : null,
  ].filter(Boolean),
  callbacks: {
    async jwt({ token, user, trigger }) {
      // Initial sign in
      if (user) {
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          select: {
            id: true,
            email: true,
            name: true,
            image: true,
            role: true,
            isBanned: true,
            isPremium: true,
            premiumUntil: true,
            reviewColor: true,
            hideAds: true,
            steamProfileUrl: true,
            showSteamProfile: true,
          },
        });

        if (dbUser) {
          token.id = dbUser.id;
          token.email = dbUser.email;
          token.name = dbUser.name;
          token.picture = dbUser.image;
          token.role = dbUser.role;
          token.isBanned = dbUser.isBanned;
          token.isPremium = dbUser.isPremium;
          token.premiumUntil = dbUser.premiumUntil;
          token.reviewColor = dbUser.reviewColor;
          token.hideAds = dbUser.hideAds;
          token.steamProfileUrl = dbUser.steamProfileUrl;
          token.showSteamProfile = dbUser.showSteamProfile;
        }
      }

      // Update session on trigger (e.g., after updating user profile)
      if (trigger === "update") {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: {
            id: true,
            email: true,
            name: true,
            image: true,
            role: true,
            isBanned: true,
            isPremium: true,
            premiumUntil: true,
            reviewColor: true,
            hideAds: true,
            steamProfileUrl: true,
            showSteamProfile: true,
          },
        });

        if (dbUser) {
          token.name = dbUser.name;
          token.picture = dbUser.image;
          token.role = dbUser.role;
          token.isPremium = dbUser.isPremium;
          token.premiumUntil = dbUser.premiumUntil;
          token.reviewColor = dbUser.reviewColor;
          token.hideAds = dbUser.hideAds;
          token.steamProfileUrl = dbUser.steamProfileUrl;
          token.showSteamProfile = dbUser.showSteamProfile;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.name = token.name as string;
        session.user.image = token.picture as string;
        session.user.role = token.role as string;
        session.user.isBanned = token.isBanned as boolean;
        session.user.isPremium = token.isPremium as boolean;
        session.user.premiumUntil = token.premiumUntil as Date | null;
        session.user.reviewColor = token.reviewColor as string | null;
        session.user.hideAds = token.hideAds as boolean;
        session.user.steamProfileUrl = token.steamProfileUrl as string | null | undefined;
        session.user.showSteamProfile = token.showSteamProfile as boolean | undefined;
      }
      return session;
    },
    async signIn({ user }) {
      // Check if user is banned
      const dbUser = await prisma.user.findUnique({
        where: { email: user.email || "" },
        select: { isBanned: true },
      });

      if (dbUser?.isBanned) {
        return false;
      }

      return true;
    },
  },
  events: {
    async linkAccount({ user, account, profile }) {
      if (!account) return;
      const data: Record<string, any> = {};

      if (account.provider === "steam") {
        data.steamId = (profile as any)?.steamid || account.providerAccountId;
        data.steamProfileUrl = (profile as any)?.profileurl || null;
      }

      if (account.provider === "discord") {
        data.discordId = account.providerAccountId;
        const discordProfile = profile as any;
        data.discordUsername = discordProfile?.global_name || discordProfile?.username || null;
      }

      if (account.provider === "line") {
        data.lineId = account.providerAccountId;
        data.lineDisplayName = (profile as any)?.name || (profile as any)?.displayName || null;
      }

      if (Object.keys(data).length > 0) {
        await prisma.user.update({
          where: { id: user.id },
          data,
        });
      }
    },
  },
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  jwt: {
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
});

// Default options for helpers like getServerSession
export const authOptions: NextAuthOptions = buildAuthOptions();
