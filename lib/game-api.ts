import { prisma } from "./prisma";
import axios from "axios";

const CACHE_DURATION = parseInt(process.env.CACHE_DURATION_SECONDS || "300") * 1000; // 5 minutes default

interface SteamGameDetails {
  appid: number;
  name: string;
  type: string;
  short_description?: string;
  header_image?: string;
  developers?: string[];
  publishers?: string[];
  price_overview?: {
    final_formatted: string;
  };
  release_date?: {
    date: string;
  };
  genres?: Array<{ description: string }>;
}

interface SteamPlayerCount {
  player_count: number;
}

interface GameData {
  id: string;
  platform: "steam" | "itch";
  name: string;
  description?: string;
  image?: string;
  currentPlayers?: number;
  peakPlayers?: number;
  price?: string;
  releaseDate?: string;
  developer?: string;
  publisher?: string;
  genres?: string[];
  tags?: string[];
  storeUrl?: string;
}

export class GameAPIService {
  private static steamApiKey = process.env.STEAM_API_KEY;

  /**
   * Search games across platforms
   */
  static async searchGames(query: string, limit: number = 10): Promise<GameData[]> {
    const results: GameData[] = [];

    // Search Steam
    try {
      const steamResults = await this.searchSteam(query, limit);
      results.push(...steamResults);
    } catch (error) {
      console.error("Steam search error:", error);
    }

    // Search Itch.io (note: Itch.io doesn't have official search API, would need scraping)
    // For now, we'll focus on Steam

    return results;
  }

  /**
   * Search Steam games
   */
  private static async searchSteam(query: string, limit: number): Promise<GameData[]> {
    try {
      // Steam doesn't have a direct search API, so we use the store search
      const response = await axios.get(
        `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(query)}&l=english&cc=US`
      );

      const items = response.data.items?.slice(0, limit) || [];

      return items.map((item: any) => ({
        id: item.id.toString(),
        platform: "steam" as const,
        name: item.name,
        image: item.tiny_image,
        price: item.price?.final_formatted,
      }));
    } catch (error) {
      console.error("Steam search error:", error);
      return [];
    }
  }

  /**
   * Get detailed game information with caching
   */
  static async getGameDetails(gameId: string, platform: "steam" | "itch", acceptLanguage: string = 'ja'): Promise<GameData | null> {
    // Check cache first
    const cached = await this.getCachedGame(gameId, platform);
    if (cached) {
      return cached;
    }

    // Fetch fresh data
    let gameData: GameData | null = null;

    if (platform === "steam") {
      gameData = await this.fetchSteamGameDetails(gameId, acceptLanguage);
    } else if (platform === "itch") {
      gameData = await this.fetchItchGameDetails(gameId);
    }

    // Cache the result
    if (gameData) {
      await this.cacheGame(gameData);
    }

    return gameData;
  }

  /**
   * Get current player count for a Steam game
   */
  static async getSteamPlayerCount(appId: string): Promise<number | null> {
    try {
      const response = await axios.get<{ response: SteamPlayerCount }>(
        `https://api.steampowered.com/ISteamUserStats/GetNumberOfCurrentPlayers/v1/?appid=${appId}`
      );

      return response.data.response.player_count;
    } catch (error) {
      console.error("Error fetching Steam player count:", error);
      return null;
    }
  }

  /**
   * Parse Accept-Language header and convert to Steam language code
   */
  private static parseAcceptLanguage(acceptLanguageHeader: string): string {
    // Accept-Language format: "en-US,en;q=0.9,ja;q=0.8"
    // Take the first language code
    const lang = acceptLanguageHeader.split(',')[0].split(';')[0].toLowerCase();

    // Map common language codes to Steam language codes
    if (lang.startsWith('ja')) return 'japanese';
    if (lang.startsWith('ko')) return 'korean';
    if (lang.startsWith('zh-cn')) return 'schinese';
    if (lang.startsWith('zh-tw') || lang.startsWith('zh-hk')) return 'tchinese';
    if (lang.startsWith('fr')) return 'french';
    if (lang.startsWith('de')) return 'german';
    if (lang.startsWith('es')) return 'spanish';
    if (lang.startsWith('pt')) return 'portuguese';
    if (lang.startsWith('ru')) return 'russian';
    if (lang.startsWith('en')) return 'english';

    return 'japanese'; // Default to Japanese for this app
  }

  /**
   * Fetch Steam game details
   */
  private static async fetchSteamGameDetails(appId: string, acceptLanguage: string): Promise<GameData | null> {
    try {
      const language = this.parseAcceptLanguage(acceptLanguage);
      const [detailsResponse, playerCount] = await Promise.all([
        axios.get(`https://store.steampowered.com/api/appdetails?appids=${appId}&l=${language}`),
        this.getSteamPlayerCount(appId),
      ]);

      const gameData = detailsResponse.data[appId];

      if (!gameData || !gameData.success) {
        return null;
      }

      const data: SteamGameDetails = gameData.data;

      return {
        id: appId,
        platform: "steam",
        name: data.name,
        description: data.short_description,
        image: data.header_image,
        currentPlayers: playerCount || undefined,
        price: data.price_overview?.final_formatted,
        releaseDate: data.release_date?.date,
        developer: data.developers?.[0],
        publisher: data.publishers?.[0],
        genres: data.genres?.map(g => g.description),
        storeUrl: `https://store.steampowered.com/app/${appId}`,
      };
    } catch (error) {
      console.error("Error fetching Steam game details:", error);
      return null;
    }
  }

  /**
   * Fetch Itch.io game details
   * Note: Itch.io doesn't have a public API for game details
   * This is a placeholder for future implementation
   */
  private static async fetchItchGameDetails(gameId: string): Promise<GameData | null> {
    // TODO: Implement Itch.io scraping or use their API if available
    console.warn("Itch.io API not yet implemented");
    return null;
  }

  /**
   * Get cached game data
   */
  private static async getCachedGame(gameId: string, platform: string): Promise<GameData | null> {
    const cached = await prisma.gameCache.findUnique({
      where: { gameId: `${platform}_${gameId}` },
    });

    if (!cached) {
      return null;
    }

    const cacheAge = Date.now() - cached.lastFetched.getTime();
    if (cacheAge > CACHE_DURATION) {
      // Cache expired
      return null;
    }

    return {
      id: gameId,
      platform: platform as "steam" | "itch",
      name: cached.name,
      description: cached.description || undefined,
      image: cached.image || undefined,
      currentPlayers: cached.currentPlayers || undefined,
      peakPlayers: cached.peakPlayers || undefined,
      price: cached.price || undefined,
      releaseDate: cached.releaseDate || undefined,
      developer: cached.developer || undefined,
      publisher: cached.publisher || undefined,
      genres: cached.genres ? JSON.parse(cached.genres) : undefined,
      tags: cached.tags ? JSON.parse(cached.tags) : undefined,
    };
  }

  /**
   * Cache game data
   */
  private static async cacheGame(game: GameData): Promise<void> {
    await prisma.gameCache.upsert({
      where: { gameId: `${game.platform}_${game.id}` },
      update: {
        name: game.name,
        description: game.description,
        image: game.image,
        currentPlayers: game.currentPlayers,
        peakPlayers: game.peakPlayers,
        price: game.price,
        releaseDate: game.releaseDate,
        developer: game.developer,
        publisher: game.publisher,
        genres: game.genres ? JSON.stringify(game.genres) : null,
        tags: game.tags ? JSON.stringify(game.tags) : null,
        lastFetched: new Date(),
      },
      create: {
        gameId: `${game.platform}_${game.id}`,
        platform: game.platform,
        name: game.name,
        description: game.description,
        image: game.image,
        currentPlayers: game.currentPlayers,
        peakPlayers: game.peakPlayers,
        price: game.price,
        releaseDate: game.releaseDate,
        developer: game.developer,
        publisher: game.publisher,
        genres: game.genres ? JSON.stringify(game.genres) : null,
        tags: game.tags ? JSON.stringify(game.tags) : null,
      },
    });
  }

  /**
   * Batch fetch multiple games
   */
  static async batchGetGames(gameIds: Array<{ id: string; platform: "steam" | "itch" }>, acceptLanguage: string = 'ja'): Promise<GameData[]> {
    const results = await Promise.all(
      gameIds.map(({ id, platform }) => this.getGameDetails(id, platform, acceptLanguage))
    );

    return results.filter((game): game is GameData => game !== null);
  }
}
