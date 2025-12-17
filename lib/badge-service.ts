import { prisma } from '@/lib/prisma';
import { defaultBadges } from '@/lib/badge-definitions';

export async function ensureDefaultBadges(prismaClient = prisma) {
  const operations = defaultBadges.map((badge) =>
    prismaClient.badge.upsert({
      where: { code: badge.code },
      update: {
        name: badge.name,
        description: badge.description,
        icon: badge.icon,
        themeColor: badge.themeColor,
        category: badge.category,
        sortOrder: badge.sortOrder ?? 0,
        isActive: true,
      },
      create: {
        code: badge.code,
        name: badge.name,
        description: badge.description,
        icon: badge.icon,
        themeColor: badge.themeColor,
        category: badge.category,
        sortOrder: badge.sortOrder ?? 0,
        isActive: true,
      },
    })
  );

  await prismaClient.$transaction(operations);
}
