/**
 * 価格履歴サービス
 * ゲームの価格履歴を記録・取得
 */

import { prisma } from './prisma';

export interface PriceRecord {
  id: string;
  gameId: string;
  platform: string;
  price: string | null;
  priceInCents: number | null;
  currency: string | null;
  isFree: boolean;
  discount: number | null;
  originalPrice: string | null;
  recordedAt: Date;
}

export class PriceHistoryService {
  /**
   * 価格情報を記録
   */
  static async recordPrice(params: {
    gameId: string;
    platform: 'steam' | 'itch';
    price?: string;
    priceInCents?: number;
    currency?: string;
    isFree?: boolean;
    discount?: number;
    originalPrice?: string;
  }): Promise<void> {
    try {
      // 同じ日に既に記録があれば更新、なければ新規作成
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const existing = await prisma.priceHistory.findFirst({
        where: {
          gameId: params.gameId,
          platform: params.platform,
          recordedAt: {
            gte: today,
          },
        },
      });

      if (existing) {
        // 今日既に記録がある場合は更新
        await prisma.priceHistory.update({
          where: { id: existing.id },
          data: {
            price: params.price,
            priceInCents: params.priceInCents,
            currency: params.currency,
            isFree: params.isFree || false,
            discount: params.discount,
            originalPrice: params.originalPrice,
          },
        });
      } else {
        // 新規作成
        await prisma.priceHistory.create({
          data: {
            gameId: params.gameId,
            platform: params.platform,
            price: params.price,
            priceInCents: params.priceInCents,
            currency: params.currency,
            isFree: params.isFree || false,
            discount: params.discount,
            originalPrice: params.originalPrice,
          },
        });
      }
    } catch (error) {
      console.error('Error recording price history:', error);
    }
  }

  /**
   * 価格履歴を取得（過去30日）
   */
  static async getPriceHistory(
    gameId: string,
    platform: string,
    days: number = 30
  ): Promise<PriceRecord[]> {
    try {
      const since = new Date();
      since.setDate(since.getDate() - days);

      const records = await prisma.priceHistory.findMany({
        where: {
          gameId,
          platform,
          recordedAt: {
            gte: since,
          },
        },
        orderBy: {
          recordedAt: 'asc',
        },
      });

      return records;
    } catch (error) {
      console.error('Error fetching price history:', error);
      return [];
    }
  }

  /**
   * 最安値を取得
   */
  static async getLowestPrice(
    gameId: string,
    platform: string
  ): Promise<PriceRecord | null> {
    try {
      const record = await prisma.priceHistory.findFirst({
        where: {
          gameId,
          platform,
          isFree: false,
          priceInCents: {
            not: null,
          },
        },
        orderBy: {
          priceInCents: 'asc',
        },
      });

      return record;
    } catch (error) {
      console.error('Error fetching lowest price:', error);
      return null;
    }
  }

  /**
   * 価格が変更されたか確認
   */
  static async hasPriceChanged(
    gameId: string,
    platform: string,
    currentPriceInCents?: number
  ): Promise<boolean> {
    try {
      if (currentPriceInCents === undefined) return false;

      const latest = await prisma.priceHistory.findFirst({
        where: {
          gameId,
          platform,
        },
        orderBy: {
          recordedAt: 'desc',
        },
      });

      if (!latest) return true; // 初回記録

      return latest.priceInCents !== currentPriceInCents;
    } catch (error) {
      console.error('Error checking price change:', error);
      return false;
    }
  }

  /**
   * セール中のゲームを取得
   */
  static async getGamesOnSale(
    platform: string,
    limit: number = 20
  ): Promise<PriceRecord[]> {
    try {
      const records = await prisma.priceHistory.findMany({
        where: {
          platform,
          discount: {
            not: null,
            gt: 0,
          },
        },
        orderBy: {
          discount: 'desc',
        },
        take: limit,
        distinct: ['gameId'],
      });

      return records;
    } catch (error) {
      console.error('Error fetching games on sale:', error);
      return [];
    }
  }
}
