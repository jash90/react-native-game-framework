/**
 * Storage Service
 *
 * Persistent storage service using AsyncStorage.
 * Handles game settings, high scores, and user data.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface StorageConfig {
  /** Prefix for all storage keys */
  prefix?: string;
}

const DEFAULT_CONFIG: StorageConfig = {
  prefix: '@game/',
};

/**
 * Storage Service
 *
 * @example
 * ```tsx
 * // Initialize
 * const storageService = StorageService.getInstance();
 * storageService.setConfig({ prefix: '@myGame/' });
 *
 * // Basic operations
 * await storageService.set('highScore', 1000);
 * const highScore = await storageService.get<number>('highScore', 0);
 *
 * // Settings
 * await storageService.setSettings({ soundEnabled: true, haptics: false });
 * const settings = await storageService.getSettings();
 *
 * // High scores
 * await storageService.saveHighScore(5000);
 * const topScores = await storageService.getHighScores(10);
 * ```
 */
export class StorageService {
  private static instance: StorageService;
  private config: StorageConfig;

  private constructor() {
    this.config = { ...DEFAULT_CONFIG };
  }

  /**
   * Get singleton instance
   */
  static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  /**
   * Update configuration
   */
  setConfig(config: Partial<StorageConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Get storage key with prefix
   */
  private getKey(key: string): string {
    return `${this.config.prefix}${key}`;
  }

  // ============================================
  // Basic Operations
  // ============================================

  /**
   * Get a value from storage
   */
  async get<T>(key: string, defaultValue: T): Promise<T> {
    try {
      const value = await AsyncStorage.getItem(this.getKey(key));
      if (value === null) {
        return defaultValue;
      }
      return JSON.parse(value) as T;
    } catch (error) {
      console.warn(`StorageService: Failed to get "${key}"`, error);
      return defaultValue;
    }
  }

  /**
   * Set a value in storage
   */
  async set<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(this.getKey(key), JSON.stringify(value));
    } catch (error) {
      console.warn(`StorageService: Failed to set "${key}"`, error);
    }
  }

  /**
   * Remove a value from storage
   */
  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.getKey(key));
    } catch (error) {
      console.warn(`StorageService: Failed to remove "${key}"`, error);
    }
  }

  /**
   * Check if a key exists
   */
  async has(key: string): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(this.getKey(key));
      return value !== null;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get multiple values
   */
  async getMultiple<T extends Record<string, unknown>>(
    keys: string[],
    defaults: T
  ): Promise<T> {
    try {
      const prefixedKeys = keys.map((k) => this.getKey(k));
      const pairs = await AsyncStorage.multiGet(prefixedKeys);

      const result = { ...defaults };
      pairs.forEach(([key, value]) => {
        const originalKey = key.replace(this.config.prefix ?? '', '');
        if (value !== null && originalKey in result) {
          try {
            (result as Record<string, unknown>)[originalKey] = JSON.parse(value);
          } catch {
            // Keep default value
          }
        }
      });

      return result;
    } catch (error) {
      console.warn('StorageService: Failed to get multiple values', error);
      return defaults;
    }
  }

  /**
   * Set multiple values
   */
  async setMultiple(values: Record<string, unknown>): Promise<void> {
    try {
      const pairs: [string, string][] = Object.entries(values).map(([key, value]) => [
        this.getKey(key),
        JSON.stringify(value),
      ]);
      await AsyncStorage.multiSet(pairs);
    } catch (error) {
      console.warn('StorageService: Failed to set multiple values', error);
    }
  }

  // ============================================
  // Settings Management
  // ============================================

  /**
   * Default settings structure
   */
  private getDefaultSettings(): GameSettings {
    return {
      soundEnabled: true,
      musicEnabled: true,
      hapticsEnabled: true,
      soundVolume: 1.0,
      musicVolume: 0.5,
    };
  }

  /**
   * Get game settings
   */
  async getSettings(): Promise<GameSettings> {
    return this.get<GameSettings>('settings', this.getDefaultSettings());
  }

  /**
   * Save game settings
   */
  async setSettings(settings: Partial<GameSettings>): Promise<void> {
    const current = await this.getSettings();
    await this.set('settings', { ...current, ...settings });
  }

  /**
   * Reset settings to defaults
   */
  async resetSettings(): Promise<void> {
    await this.set('settings', this.getDefaultSettings());
  }

  // ============================================
  // High Scores Management
  // ============================================

  /**
   * Get high scores list
   */
  async getHighScores(limit = 10): Promise<HighScoreEntry[]> {
    const scores = await this.get<HighScoreEntry[]>('highScores', []);
    return scores.slice(0, limit);
  }

  /**
   * Save a new high score
   */
  async saveHighScore(
    score: number,
    metadata?: Record<string, unknown>
  ): Promise<{ rank: number; isNewHighScore: boolean }> {
    const scores = await this.get<HighScoreEntry[]>('highScores', []);

    const newEntry: HighScoreEntry = {
      score,
      date: Date.now(),
      ...metadata,
    };

    // Find position to insert
    let rank = scores.findIndex((s) => score > s.score);
    if (rank === -1) {
      rank = scores.length;
    }

    // Insert at position
    scores.splice(rank, 0, newEntry);

    // Keep only top 100
    const topScores = scores.slice(0, 100);

    await this.set('highScores', topScores);

    return {
      rank: rank + 1, // 1-indexed
      isNewHighScore: rank === 0,
    };
  }

  /**
   * Get the highest score
   */
  async getHighScore(): Promise<number> {
    const scores = await this.getHighScores(1);
    return scores[0]?.score ?? 0;
  }

  /**
   * Clear all high scores
   */
  async clearHighScores(): Promise<void> {
    await this.set('highScores', []);
  }

  // ============================================
  // Game Progress Management
  // ============================================

  /**
   * Save game progress
   */
  async saveProgress<T extends Record<string, unknown>>(progress: T): Promise<void> {
    await this.set('progress', {
      ...progress,
      savedAt: Date.now(),
    });
  }

  /**
   * Load game progress
   */
  async loadProgress<T extends Record<string, unknown>>(): Promise<T | null> {
    return this.get<T | null>('progress', null);
  }

  /**
   * Clear game progress
   */
  async clearProgress(): Promise<void> {
    await this.remove('progress');
  }

  /**
   * Check if there's saved progress
   */
  async hasProgress(): Promise<boolean> {
    return this.has('progress');
  }

  // ============================================
  // Statistics Management
  // ============================================

  /**
   * Get game statistics
   */
  async getStats(): Promise<GameStats> {
    return this.get<GameStats>('stats', {
      gamesPlayed: 0,
      totalScore: 0,
      totalPlayTime: 0,
      bestCombo: 0,
      achievements: [],
    });
  }

  /**
   * Update game statistics
   */
  async updateStats(update: Partial<GameStats>): Promise<void> {
    const current = await this.getStats();
    await this.set('stats', {
      ...current,
      ...update,
      gamesPlayed: (current.gamesPlayed ?? 0) + (update.gamesPlayed ?? 0),
      totalScore: (current.totalScore ?? 0) + (update.totalScore ?? 0),
      totalPlayTime: (current.totalPlayTime ?? 0) + (update.totalPlayTime ?? 0),
      bestCombo: Math.max(current.bestCombo ?? 0, update.bestCombo ?? 0),
    });
  }

  /**
   * Reset all statistics
   */
  async resetStats(): Promise<void> {
    await this.set('stats', {
      gamesPlayed: 0,
      totalScore: 0,
      totalPlayTime: 0,
      bestCombo: 0,
      achievements: [],
    });
  }

  // ============================================
  // Utility Methods
  // ============================================

  /**
   * Clear all game data
   */
  async clearAll(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const gameKeys = keys.filter((k) => k.startsWith(this.config.prefix ?? ''));
      await AsyncStorage.multiRemove(gameKeys);
    } catch (error) {
      console.warn('StorageService: Failed to clear all data', error);
    }
  }

  /**
   * Export all game data
   */
  async exportData(): Promise<Record<string, unknown>> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const gameKeys = keys.filter((k) => k.startsWith(this.config.prefix ?? ''));
      const pairs = await AsyncStorage.multiGet(gameKeys);

      const data: Record<string, unknown> = {};
      pairs.forEach(([key, value]) => {
        const originalKey = key.replace(this.config.prefix ?? '', '');
        if (value !== null) {
          try {
            data[originalKey] = JSON.parse(value);
          } catch {
            data[originalKey] = value;
          }
        }
      });

      return data;
    } catch (error) {
      console.warn('StorageService: Failed to export data', error);
      return {};
    }
  }

  /**
   * Import game data
   */
  async importData(data: Record<string, unknown>): Promise<void> {
    await this.setMultiple(data);
  }
}

// ============================================
// Types
// ============================================

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  hapticsEnabled: boolean;
  soundVolume: number;
  musicVolume: number;
  [key: string]: unknown;
}

export interface HighScoreEntry {
  score: number;
  date: number;
  [key: string]: unknown;
}

export interface GameStats {
  gamesPlayed: number;
  totalScore: number;
  totalPlayTime: number;
  bestCombo: number;
  achievements: string[];
  [key: string]: unknown;
}

// Export singleton instance
export const storageService = StorageService.getInstance();
