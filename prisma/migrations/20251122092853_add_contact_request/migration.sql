-- CreateTable
CREATE TABLE "ContactRequest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "type" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "resolution" TEXT,
    "meta" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ContactRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "email" TEXT,
    "emailVerified" DATETIME,
    "image" TEXT,
    "bio" TEXT,
    "location" TEXT,
    "website" TEXT,
    "discordId" TEXT,
    "discordUsername" TEXT,
    "steamId" TEXT,
    "steamProfileUrl" TEXT,
    "showSteamProfile" BOOLEAN NOT NULL DEFAULT false,
    "lineId" TEXT,
    "lineDisplayName" TEXT,
    "role" TEXT NOT NULL DEFAULT 'USER',
    "isBanned" BOOLEAN NOT NULL DEFAULT false,
    "bannedAt" DATETIME,
    "bannedReason" TEXT,
    "postsCount" INTEGER NOT NULL DEFAULT 0,
    "followersCount" INTEGER NOT NULL DEFAULT 0,
    "followingCount" INTEGER NOT NULL DEFAULT 0,
    "isPremium" BOOLEAN NOT NULL DEFAULT false,
    "premiumSince" DATETIME,
    "premiumUntil" DATETIME,
    "reviewColor" TEXT,
    "hideAds" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_User" ("bannedAt", "bannedReason", "bio", "createdAt", "email", "emailVerified", "followersCount", "followingCount", "hideAds", "id", "image", "isBanned", "isPremium", "location", "name", "postsCount", "premiumSince", "premiumUntil", "reviewColor", "role", "updatedAt", "website") SELECT "bannedAt", "bannedReason", "bio", "createdAt", "email", "emailVerified", "followersCount", "followingCount", "hideAds", "id", "image", "isBanned", "isPremium", "location", "name", "postsCount", "premiumSince", "premiumUntil", "reviewColor", "role", "updatedAt", "website" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "User_discordId_key" ON "User"("discordId");
CREATE UNIQUE INDEX "User_steamId_key" ON "User"("steamId");
CREATE UNIQUE INDEX "User_lineId_key" ON "User"("lineId");
CREATE INDEX "User_email_idx" ON "User"("email");
CREATE INDEX "User_role_idx" ON "User"("role");
CREATE INDEX "User_postsCount_idx" ON "User"("postsCount");
CREATE INDEX "User_isPremium_idx" ON "User"("isPremium");
CREATE INDEX "User_isPremium_premiumUntil_idx" ON "User"("isPremium", "premiumUntil");
PRAGMA foreign_key_check("User");
PRAGMA foreign_keys=ON;

-- CreateIndex
CREATE INDEX "ContactRequest_status_idx" ON "ContactRequest"("status");

-- CreateIndex
CREATE INDEX "ContactRequest_createdAt_idx" ON "ContactRequest"("createdAt");

-- CreateIndex
CREATE INDEX "ContactRequest_userId_idx" ON "ContactRequest"("userId");
