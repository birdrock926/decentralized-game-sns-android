import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string; // "USER" or "ADMIN"
      isBanned: boolean;
    } & DefaultSession["user"];
  }
}
