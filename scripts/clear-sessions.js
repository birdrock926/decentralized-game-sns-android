/**
 * Clear all sessions from the database
 *
 * Usage:
 *   node scripts/clear-sessions.js
 *
 * This is useful when:
 * - Switching between database and JWT session strategies
 * - Encountering JWT session errors
 * - Need to force logout all users
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function clearSessions() {
  try {
    console.log('🧹 Clearing all sessions...');

    const result = await prisma.session.deleteMany({});

    console.log(`✅ Successfully deleted ${result.count} session(s)`);
    console.log('');
    console.log('Next steps:');
    console.log('1. Clear browser cookies (or use incognito mode)');
    console.log('2. Restart the development server');
    console.log('3. Log in again');
  } catch (error) {
    console.error('❌ Error clearing sessions:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

clearSessions();
