/**
 * Framework Types - Public API
 */

// Grid types
export type {
  CellPosition,
  BaseTile,
  BaseMatch,
  GridDimensions,
  BaseDirection,
  GridState,
  GridUpdateResult,
} from './grid.types';

export {
  CARDINAL_DIRECTIONS,
  DIAGONAL_DIRECTIONS,
  ALL_DIRECTIONS,
} from './grid.types';

// Game types
export type {
  BaseGamePhase,
  BaseGameOverReason,
  BlockedAction,
  BaseGameState,
  BaseGameActions,
  BaseGameConfig,
  BaseGameStats,
  AnimationConfig,
  PhaseChangeCallback,
  GridUpdateCallback,
  MatchFoundCallback,
  OrchestratorCallbacks,
} from './game.types';

export {
  DEFAULT_BASE_CONFIG,
  DEFAULT_ANIMATION_CONFIG,
} from './game.types';
