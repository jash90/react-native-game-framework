/**
 * Framework BaseScoreCalculator
 * Abstract base class for game scoring systems
 */

import type { BaseMatch } from '../types/grid.types';

/**
 * Base score result interface
 */
export interface BaseScoreResult {
  baseScore: number;
  bonuses: number;
  multiplier: number;
  totalScore: number;
}

/**
 * Configuration for BaseScoreCalculator
 */
export interface BaseScoreConfig {
  baseScore: number;
  comboMultiplier: number;
}

/**
 * Default score configuration
 */
export const DEFAULT_SCORE_CONFIG: BaseScoreConfig = {
  baseScore: 100,
  comboMultiplier: 1.5,
};

/**
 * Abstract base class for game scoring systems
 * @template TMatch - The match type extending BaseMatch
 * @template TScoreResult - The score result type extending BaseScoreResult
 * @template TConfig - The configuration type
 */
export abstract class BaseScoreCalculator<
  TMatch extends BaseMatch = BaseMatch,
  TScoreResult extends BaseScoreResult = BaseScoreResult,
  TConfig extends BaseScoreConfig = BaseScoreConfig
> {
  protected readonly config: TConfig;

  constructor(config: TConfig = DEFAULT_SCORE_CONFIG as TConfig) {
    this.config = config;
  }

  // ==================== CORE SCORING ====================

  /**
   * Calculate combo multiplier
   * @param combo - Current combo count (1-based)
   * @returns Multiplier value
   */
  calculateComboMultiplier(combo: number): number {
    if (combo <= 1) return 1;
    return Math.pow(this.config.comboMultiplier, combo - 1);
  }

  /**
   * Calculate total score for multiple matches
   * @param matches - Array of matches
   * @param baseCombo - Starting combo value
   * @returns Total score
   */
  calculateMatchesScore(matches: TMatch[], baseCombo: number = 1): number {
    let totalScore = 0;

    for (let i = 0; i < matches.length; i++) {
      const combo = baseCombo + i;
      const result = this.calculateScore(matches[i], combo);
      totalScore += result.totalScore;
    }

    return totalScore;
  }

  // ==================== FORMATTING ====================

  /**
   * Format score for display (e.g., 1.5K, 2.3M)
   */
  formatScore(score: number): string {
    if (score >= 1_000_000) {
      return `${(score / 1_000_000).toFixed(1)}M`;
    }
    if (score >= 1_000) {
      return `${(score / 1_000).toFixed(1)}K`;
    }
    return score.toString();
  }

  /**
   * Format score with thousands separator
   */
  formatScoreWithSeparator(score: number, separator: string = ','): string {
    return score.toString().replace(/\B(?=(\d{3})+(?!\d))/g, separator);
  }

  // ==================== UTILITIES ====================

  /**
   * Round score to nearest integer
   */
  protected roundScore(score: number): number {
    return Math.round(score);
  }

  /**
   * Clamp score between min and max values
   */
  protected clampScore(score: number, min: number = 0, max: number = Number.MAX_SAFE_INTEGER): number {
    return Math.max(min, Math.min(max, score));
  }

  /**
   * Get base score from config
   */
  protected getBaseScore(): number {
    return this.config.baseScore;
  }

  // ==================== ABSTRACT METHODS ====================

  /**
   * Calculate score for a single match
   * @param match - The match to score
   * @param combo - Current combo count
   * @returns Score result with breakdown
   */
  abstract calculateScore(match: TMatch, combo?: number): TScoreResult;

  /**
   * Calculate bonus based on match properties
   * @param match - The match to calculate bonus for
   * @returns Bonus score value
   */
  abstract calculateBonus(match: TMatch): number;

  /**
   * Get score breakdown as formatted string
   * @param result - The score result
   * @returns Human-readable breakdown
   */
  abstract getScoreBreakdown(result: TScoreResult): string;
}
