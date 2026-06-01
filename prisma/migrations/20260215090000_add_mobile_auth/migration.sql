-- Mobile auth state, exchange codes, and refresh tokens
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'MobileAuthState') THEN
    CREATE TABLE "MobileAuthState" (
      "id" TEXT NOT NULL,
      "provider" TEXT NOT NULL,
      "state" TEXT NOT NULL,
      "codeVerifier" TEXT,
      "codeChallenge" TEXT,
      "codeChallengeMethod" TEXT,
      "nonce" TEXT,
      "redirectUri" TEXT NOT NULL,
      "expiresAt" TIMESTAMP(3) NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "userId" TEXT,
      CONSTRAINT "MobileAuthState_pkey" PRIMARY KEY ("id")
    );

    CREATE UNIQUE INDEX "MobileAuthState_state_key" ON "MobileAuthState"("state");
    CREATE INDEX "MobileAuthState_provider_idx" ON "MobileAuthState"("provider");
    CREATE INDEX "MobileAuthState_expiresAt_idx" ON "MobileAuthState"("expiresAt");

    ALTER TABLE "MobileAuthState" ADD CONSTRAINT "MobileAuthState_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'MobileAuthExchangeCode') THEN
    CREATE TABLE "MobileAuthExchangeCode" (
      "id" TEXT NOT NULL,
      "codeHash" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "redirectUri" TEXT,
      "expiresAt" TIMESTAMP(3) NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "usedAt" TIMESTAMP(3),
      CONSTRAINT "MobileAuthExchangeCode_pkey" PRIMARY KEY ("id")
    );

    CREATE UNIQUE INDEX "MobileAuthExchangeCode_codeHash_key" ON "MobileAuthExchangeCode"("codeHash");
    CREATE INDEX "MobileAuthExchangeCode_userId_idx" ON "MobileAuthExchangeCode"("userId");
    CREATE INDEX "MobileAuthExchangeCode_expiresAt_idx" ON "MobileAuthExchangeCode"("expiresAt");

    ALTER TABLE "MobileAuthExchangeCode" ADD CONSTRAINT "MobileAuthExchangeCode_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'MobileRefreshToken') THEN
    CREATE TABLE "MobileRefreshToken" (
      "id" TEXT NOT NULL,
      "tokenHash" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "expiresAt" TIMESTAMP(3) NOT NULL,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "revokedAt" TIMESTAMP(3),
      "rotatedFromId" TEXT,
      CONSTRAINT "MobileRefreshToken_pkey" PRIMARY KEY ("id")
    );

    CREATE UNIQUE INDEX "MobileRefreshToken_tokenHash_key" ON "MobileRefreshToken"("tokenHash");
    CREATE INDEX "MobileRefreshToken_userId_idx" ON "MobileRefreshToken"("userId");
    CREATE INDEX "MobileRefreshToken_expiresAt_idx" ON "MobileRefreshToken"("expiresAt");

    ALTER TABLE "MobileRefreshToken" ADD CONSTRAINT "MobileRefreshToken_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
