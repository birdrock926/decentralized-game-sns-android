import { NextAuthOptions } from "next-auth";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import GoogleProvider from "next-auth/providers/google";
import TwitterProvider from "next-auth/providers/twitter";
import { prisma } from "@/lib/prisma";

// Validate environment variables
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
const twitterClientId = process.env.TWITTER_CLIENT_ID;
const twitterClientSecret = process.env.TWITTER_CLIENT_SECRET;

if (!googleClientId || !googleClientSecret) {
  console.warn('⚠️  Google OAuth credentials are not configured. Google login will not work.');
  console.warn('   Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your .env file.');
}

if (!twitterClientId || !twitterClientSecret) {
  console.warn('⚠️  Twitter OAuth credentials are not configured. Twitter login will not work.');
  console.warn('   Please set TWITTER_CLIENT_ID and TWITTER_CLIENT_SECRET in your .env file.');
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: googleClientId || "",
      clientSecret: googleClientSecret || "",
    }),
    TwitterProvider({
      clientId: twitterClientId || "",
      clientSecret: twitterClientSecret || "",
      version: "2.0",
    }),
  ],
  callbacks: {
    async jwt({ token, user, account, trigger }) {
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
};
