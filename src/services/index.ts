/**
 * Services
 *
 * Framework services for sound, haptics, and storage.
 */

export {
  SoundService,
  soundService,
  type SoundConfig,
  type PlayOptions,
} from './SoundService';

export {
  HapticsService,
  hapticsService,
  type HapticsConfig,
  type HapticStyle,
} from './HapticsService';

export {
  StorageService,
  storageService,
  type StorageConfig,
  type GameSettings,
  type HighScoreEntry,
  type GameStats,
} from './StorageService';
