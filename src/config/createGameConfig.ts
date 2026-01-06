/**
 * Game Configuration Factory
 *
 * Factory function for creating game configurations with sensible defaults.
 */

import {
  type GameConfig,
  type GameFeatures,
  type TimerConfig,
  type ScoringConfig,
  type AudioConfig,
  type DisplayConfig,
  DEFAULT_FEATURES,
  DEFAULT_TIMER_CONFIG,
  DEFAULT_SCORING_CONFIG,
  DEFAULT_AUDIO_CONFIG,
  DEFAULT_DISPLAY_CONFIG,
} from './GameConfig';

export interface CreateGameConfigOptions {
  /** Unique game identifier */
  id: string;
  /** Game name */
  name: string;
  /** Game version */
  version?: string;
  /** Feature flags (merged with defaults) */
  features?: Partial<GameFeatures>;
  /** Timer configuration */
  timer?: Partial<TimerConfig>;
  /** Scoring configuration */
  scoring?: Partial<ScoringConfig>;
  /** Audio configuration */
  audio?: Partial<AudioConfig>;
  /** Display configuration */
  display?: Partial<DisplayConfig>;
  /** Storage key prefix (defaults to @{id}/) */
  storagePrefix?: string;
  /** Custom metadata */
  metadata?: Record<string, unknown>;
}

/**
 * Create a game configuration with sensible defaults
 *
 * @example
 * ```tsx
 * // Basic configuration
 * const config = createGameConfig({
 *   id: 'my-game',
 *   name: 'My Awesome Game',
 * });
 *
 * // With timer and scoring
 * const config = createGameConfig({
 *   id: 'puzzle-game',
 *   name: 'Puzzle Challenge',
 *   features: {
 *     timer: true,
 *     haptics: true,
 *   },
 *   timer: {
 *     mode: 'countdown',
 *     initialTime: 120,
 *     lowTimeThreshold: 30,
 *   },
 *   scoring: {
 *     combos: true,
 *     basePoints: 100,
 *   },
 * });
 *
 * // Minimal (no timer, no score)
 * const config = createGameConfig({
 *   id: 'casual-game',
 *   name: 'Casual Fun',
 *   features: {
 *     timer: false,
 *     score: false,
 *   },
 * });
 * ```
 */
export function createGameConfig(options: CreateGameConfigOptions): GameConfig {
  const {
    id,
    name,
    version = '1.0.0',
    features = {},
    timer = {},
    scoring = {},
    audio = {},
    display = {},
    storagePrefix,
    metadata = {},
  } = options;

  // Merge features with defaults
  const mergedFeatures: GameFeatures = {
    ...DEFAULT_FEATURES,
    ...features,
  };

  // Determine timer config based on features
  const mergedTimer: TimerConfig = mergedFeatures.timer
    ? {
        ...DEFAULT_TIMER_CONFIG,
        mode: timer.mode ?? 'countdown',
        ...timer,
      }
    : {
        ...DEFAULT_TIMER_CONFIG,
        mode: 'none',
      };

  // Merge scoring config
  const mergedScoring: ScoringConfig = mergedFeatures.score
    ? {
        ...DEFAULT_SCORING_CONFIG,
        ...scoring,
      }
    : scoring;

  // Merge audio config
  const mergedAudio: AudioConfig = {
    ...DEFAULT_AUDIO_CONFIG,
    ...audio,
  };

  // Merge display config based on features
  const mergedDisplay: DisplayConfig = {
    ...DEFAULT_DISPLAY_CONFIG,
    showScore: mergedFeatures.score ?? DEFAULT_DISPLAY_CONFIG.showScore,
    showTimer: mergedFeatures.timer ?? DEFAULT_DISPLAY_CONFIG.showTimer,
    showPauseButton: mergedFeatures.pause ?? DEFAULT_DISPLAY_CONFIG.showPauseButton,
    ...display,
  };

  return {
    id,
    name,
    version,
    features: mergedFeatures,
    timer: mergedTimer,
    scoring: mergedScoring,
    audio: mergedAudio,
    display: mergedDisplay,
    storagePrefix: storagePrefix ?? `@${id}/`,
    metadata,
  };
}

/**
 * Preset configurations for common game types
 */
export const GamePresets = {
  /**
   * Puzzle game preset (timer, combos, high scores)
   */
  puzzle: (options: Omit<CreateGameConfigOptions, 'features' | 'timer' | 'scoring'>): GameConfig =>
    createGameConfig({
      ...options,
      features: {
        timer: true,
        score: true,
        combos: true as unknown as undefined,
        highScores: true,
      },
      timer: {
        mode: 'countdown',
        initialTime: 120,
      },
      scoring: {
        combos: true,
        basePoints: 50,
      },
    }),

  /**
   * Casual game preset (no timer, simple scoring)
   */
  casual: (options: Omit<CreateGameConfigOptions, 'features' | 'timer'>): GameConfig =>
    createGameConfig({
      ...options,
      features: {
        timer: false,
        score: true,
        pause: true,
      },
      timer: {
        mode: 'none',
      },
    }),

  /**
   * Arcade game preset (count-up timer, high scores)
   */
  arcade: (options: Omit<CreateGameConfigOptions, 'features' | 'timer'>): GameConfig =>
    createGameConfig({
      ...options,
      features: {
        timer: true,
        score: true,
        highScores: true,
      },
      timer: {
        mode: 'countup',
      },
      scoring: {
        combos: true,
        basePoints: 100,
      },
    }),

  /**
   * Endless game preset (no timer, survival-style)
   */
  endless: (options: Omit<CreateGameConfigOptions, 'features' | 'timer'>): GameConfig =>
    createGameConfig({
      ...options,
      features: {
        timer: false,
        score: true,
        highScores: true,
        statistics: true,
      },
    }),

  /**
   * Timed challenge preset (countdown, strict time limit)
   */
  timedChallenge: (
    options: Omit<CreateGameConfigOptions, 'features' | 'timer'> & {
      timeLimit?: number;
    }
  ): GameConfig =>
    createGameConfig({
      ...options,
      features: {
        timer: true,
        score: true,
        highScores: true,
      },
      timer: {
        mode: 'countdown',
        initialTime: options.timeLimit ?? 60,
        lowTimeThreshold: 15,
        criticalTimeThreshold: 5,
      },
    }),
};
