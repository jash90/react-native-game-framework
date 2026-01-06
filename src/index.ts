/**
 * Game Framework - Public API
 *
 * Universal framework for building grid-based mobile games.
 *
 * @example
 * ```typescript
 * import {
 *   BaseGridManager,
 *   BaseScoreCalculator,
 *   createGameStore,
 *   BaseTile,
 *   BaseMatch,
 * } from 'react-native-game-framework';
 *
 * // Extend base classes for your game
 * class MyGameGridManager extends BaseGridManager<MyTile, MyMatch, MyConfig> {
 *   // Implement abstract methods
 * }
 * ```
 */

// Types
export type {
  CellPosition,
  BaseTile,
  BaseMatch,
  GridDimensions,
  BaseDirection,
  GridState,
  GridUpdateResult,
} from './types';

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
} from './types';

export {
  CARDINAL_DIRECTIONS,
  DIAGONAL_DIRECTIONS,
  ALL_DIRECTIONS,
  DEFAULT_BASE_CONFIG,
  DEFAULT_ANIMATION_CONFIG,
} from './types';

// Core
export type {
  BaseGridManagerConfig,
  BaseScoreResult,
  BaseScoreConfig,
  ValidationResult,
  SelectionValidationResult,
} from './core';

export {
  BaseGridManager,
  BaseScoreCalculator,
  DEFAULT_SCORE_CONFIG,
  BaseValidator,
} from './core';

// Utils
export type { TileComparator } from './utils';

export {
  // Grid helpers
  positionsEqual,
  isPositionInArray,
  getSelectionOrder,
  getCellKey,
  parseCellKey,
  isValidPosition,
  areAdjacent,
  getNeighbors,
  manhattanDistance,
  euclideanDistance,
  getTileAt,
  buildSelectionData,
  createEmptyGrid,
  cloneGrid,
  deepCloneGrid,
  forEachPosition,
  mapPositions,
  findPositions,
  generateTileId,
  getGridDimensions,
  // Structural sharing
  defaultTileComparator,
  updateTileSelection,
  updateTileAnimating,
  updateGridWithStructuralSharing,
  updateGridSelection,
  clearGridSelection,
  clearGridAnimations,
  updateTilesAtPositions,
  replaceTilesAtPositions,
  createGridSelector,
} from './utils';

// Store
export type {
  CreateGameStoreOptions,
  GameStoreState,
  ExtractStoreState,
} from './store';

export {
  createGameStore,
  createGridUpdater,
  createSelectionUpdater,
} from './store';

// Hooks
export type {
  TimerConfig,
  TimerState,
  StoreTimerConfig,
  PhaseTransition,
  PhaseManagerConfig,
  PhaseState,
  StandardGamePhase,
  SelectionConfig,
  SelectionValidation,
  SelectionState,
} from './hooks';

export {
  useGameTimer,
  createStoreTimer,
  createPhaseState,
  usePhaseRecovery,
  STANDARD_PHASE_CONFIG,
  createSelectionUtils,
  useSelection,
  createSelectionSet,
  isInSelectionSet,
  DEFAULT_SELECTION_CONFIG,
} from './hooks';

// Services
export type {
  BaseAnimationConfig,
  ValidationResult as OrchestratorValidationResult,
  ProcessingResult,
  PhaseCallbacks,
  BaseStateSnapshot,
  OrchestratorConfig,
  OrchestratorFactory,
} from './services';

export {
  BaseOrchestrator,
  DEFAULT_ANIMATION_CONFIG as DEFAULT_ORCHESTRATOR_ANIMATION_CONFIG,
  DEFAULT_ORCHESTRATOR_CONFIG,
  createOrchestratorSingleton,
} from './services';

// Components
export type {
  TileAnimationConfig,
  TileStyleConfig,
  BaseTileProps,
  GridSizeConfig,
  GridDimensions as ComponentGridDimensions,
  BaseGridProps,
} from './components';

export {
  BaseTile as BaseTileComponent,
  createTypedBaseTile,
  DEFAULT_TILE_ANIMATION,
  DEFAULT_TILE_STYLE,
  BaseGrid as BaseGridComponent,
  createTypedBaseGrid,
  DEFAULT_GRID_SIZE_CONFIG,
  calculateGridDimensions,
  useGridDimensions,
} from './components';
