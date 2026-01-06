/**
 * Game Configuration Types
 *
 * Master configuration type for game framework.
 */

import { type GameTheme } from '../theme/types';

/**
 * Feature flags for the game
 */
export interface GameFeatures {
  /** Enable sound effects */
  sound?: boolean;
  /** Enable background music */
  music?: boolean;
  /** Enable haptic feedback */
  haptics?: boolean;
  /** Enable timer display */
  timer?: boolean;
  /** Enable score display */
  score?: boolean;
  /** Enable pause functionality */
  pause?: boolean;
  /** Enable high score tracking */
  highScores?: boolean;
  /** Enable game statistics */
  statistics?: boolean;
}

/**
 * Timer configuration
 */
export interface TimerConfig {
  /** Timer mode */
  mode: 'countdown' | 'countup' | 'none';
  /** Initial time in seconds (for countdown) */
  initialTime?: number;
  /** Low time warning threshold */
  lowTimeThreshold?: number;
  /** Critical time threshold */
  criticalTimeThreshold?: number;
}

/**
 * Scoring configuration
 */
export interface ScoringConfig {
  /** Enable combo multipliers */
  combos?: boolean;
  /** Base points per action */
  basePoints?: number;
  /** Combo multiplier increment */
  comboMultiplier?: number;
  /** Max combo multiplier */
  maxComboMultiplier?: number;
  /** Points format */
  format?: 'full' | 'compact' | 'abbreviated';
}

/**
 * Audio configuration
 */
export interface AudioConfig {
  /** Default sound volume (0-1) */
  soundVolume?: number;
  /** Default music volume (0-1) */
  musicVolume?: number;
  /** Sound effects map */
  sounds?: Record<string, unknown>;
  /** Background music source */
  music?: unknown;
}

/**
 * Display configuration
 */
export interface DisplayConfig {
  /** Show header in game screen */
  showHeader?: boolean;
  /** Show score in header */
  showScore?: boolean;
  /** Show timer in header */
  showTimer?: boolean;
  /** Show pause button */
  showPauseButton?: boolean;
  /** Confirm before quit */
  confirmQuit?: boolean;
}

/**
 * Master game configuration
 */
export interface GameConfig {
  /** Unique game identifier */
  id: string;
  /** Game name */
  name: string;
  /** Game version */
  version?: string;
  /** Feature flags */
  features: GameFeatures;
  /** Timer configuration */
  timer?: TimerConfig;
  /** Scoring configuration */
  scoring?: ScoringConfig;
  /** Audio configuration */
  audio?: AudioConfig;
  /** Display configuration */
  display?: DisplayConfig;
  /** Custom theme (optional) */
  theme?: Partial<GameTheme>;
  /** Storage key prefix */
  storagePrefix?: string;
  /** Custom metadata */
  metadata?: Record<string, unknown>;
}

/**
 * Default game features
 */
export const DEFAULT_FEATURES: GameFeatures = {
  sound: true,
  music: true,
  haptics: true,
  timer: false,
  score: true,
  pause: true,
  highScores: true,
  statistics: true,
};

/**
 * Default timer configuration
 */
export const DEFAULT_TIMER_CONFIG: TimerConfig = {
  mode: 'none',
  initialTime: 60,
  lowTimeThreshold: 30,
  criticalTimeThreshold: 10,
};

/**
 * Default scoring configuration
 */
export const DEFAULT_SCORING_CONFIG: ScoringConfig = {
  combos: true,
  basePoints: 10,
  comboMultiplier: 0.5,
  maxComboMultiplier: 5,
  format: 'compact',
};

/**
 * Default audio configuration
 */
export const DEFAULT_AUDIO_CONFIG: AudioConfig = {
  soundVolume: 1.0,
  musicVolume: 0.5,
};

/**
 * Default display configuration
 */
export const DEFAULT_DISPLAY_CONFIG: DisplayConfig = {
  showHeader: true,
  showScore: true,
  showTimer: true,
  showPauseButton: true,
  confirmQuit: true,
};
