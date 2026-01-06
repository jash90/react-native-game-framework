/**
 * Framework Hooks - Public API
 */

// Timer hooks
export type { TimerConfig, TimerState, StoreTimerConfig } from './useGameTimer';
export { useGameTimer, createStoreTimer } from './useGameTimer';

// Phase hooks
export type {
  PhaseTransition,
  PhaseManagerConfig,
  PhaseState,
  StandardGamePhase,
} from './useGamePhase';
export {
  createPhaseState,
  usePhaseRecovery,
  STANDARD_PHASE_CONFIG,
} from './useGamePhase';

// Selection hooks
export type {
  SelectionConfig,
  SelectionValidation,
  SelectionState,
} from './useSelection';
export {
  createSelectionUtils,
  useSelection,
  createSelectionSet,
  isInSelectionSet,
  DEFAULT_SELECTION_CONFIG,
} from './useSelection';

// Sound hooks
export type { UseSoundOptions, UseSoundReturn } from './useSound';
export { useSound } from './useSound';

// Haptics hooks
export type { UseHapticsReturn } from './useHaptics';
export { useHaptics } from './useHaptics';

// Settings hooks
export type { UseSettingsReturn } from './useSettings';
export { useSettings } from './useSettings';

// Modal hooks
export type { UseModalReturn } from './useModal';
export { useModal, useModals } from './useModal';
