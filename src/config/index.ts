/**
 * Configuration Module
 *
 * Game configuration types, factory, and provider.
 */

export {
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

export {
  createGameConfig,
  type CreateGameConfigOptions,
  GamePresets,
} from './createGameConfig';

export {
  GameConfigProvider,
  useGameConfig,
  useFeatureEnabled,
  type GameConfigProviderProps,
} from './GameConfigProvider';
