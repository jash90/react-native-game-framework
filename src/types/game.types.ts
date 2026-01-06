/**
 * Framework Game Types
 * Generic type definitions for game state and configuration
 */

import type { BaseTile, BaseMatch, CellPosition } from './grid.types';

/**
 * Base game phases - extend for game-specific phases
 */
export type BaseGamePhase =
  | 'idle'
  | 'selecting'
  | 'processing'
  | 'animating'
  | 'paused'
  | 'gameOver';

/**
 * Base game over reasons - extend for game-specific reasons
 */
export type BaseGameOverReason = 'noMoves' | 'timeout' | 'completed' | null;

/**
 * Blocked action feedback
 */
export interface BlockedAction {
  type: string;
  reason: string;
  timestamp: number;
}

/**
 * Base game state interface
 * @template TTile - Tile type extending BaseTile
 * @template TPhase - Phase type extending BaseGamePhase
 * @template TGameOverReason - Game over reason type
 */
export interface BaseGameState<
  TTile extends BaseTile = BaseTile,
  TPhase extends string = BaseGamePhase,
  TGameOverReason = BaseGameOverReason
> {
  // Grid state
  grid: TTile[][];
  selectedCells: CellPosition[];

  // Scoring
  score: number;
  highScore: number;
  combo: number;

  // Game flow
  phase: TPhase;
  previousPhase: TPhase | null;
  isInitialized: boolean;

  // Feedback
  validationError: string | null;
  lastBlockedAction: BlockedAction | null;

  // External dependencies
  isReady: boolean;

  // Game over
  gameOverReason: TGameOverReason;
}

/**
 * Base game actions interface
 * @template TPhase - Phase type extending BaseGamePhase
 */
export interface BaseGameActions<TPhase extends string = BaseGamePhase> {
  // Lifecycle
  initGame: () => void;
  resetGame: () => void;

  // Flow control
  pauseGame: () => void;
  resumeGame: () => void;
  setPhase: (phase: TPhase) => void;

  // Selection
  clearSelection: () => void;

  // State management
  setReady: (ready: boolean) => void;
  setHighScore: (score: number) => void;

  // Feedback
  setBlockedAction: (type: string, reason: string) => void;
  clearBlockedAction: () => void;

  // Recovery
  forceRecoverPhase: () => void;
}

/**
 * Base game configuration
 */
export interface BaseGameConfig {
  gridSize: number;
  baseScore: number;
  comboMultiplier: number;
  animationDuration: number;
}

/**
 * Default base game configuration
 */
export const DEFAULT_BASE_CONFIG: BaseGameConfig = {
  gridSize: 6,
  baseScore: 100,
  comboMultiplier: 1.5,
  animationDuration: 300,
};

/**
 * Game stats tracking
 */
export interface BaseGameStats {
  gamesPlayed: number;
  highScore: number;
  totalScore: number;
}

/**
 * Animation timing configuration
 */
export interface AnimationConfig {
  matchDelay: number;
  clearDelay: number;
  cascadeDelay: number;
  refillDelay: number;
}

/**
 * Default animation configuration
 */
export const DEFAULT_ANIMATION_CONFIG: AnimationConfig = {
  matchDelay: 300,
  clearDelay: 300,
  cascadeDelay: 300,
  refillDelay: 200,
};

/**
 * Phase change callback
 */
export type PhaseChangeCallback<TPhase extends string> = (phase: TPhase) => void;

/**
 * Grid update callback
 */
export type GridUpdateCallback<TTile extends BaseTile> = (grid: TTile[][]) => void;

/**
 * Match found callback
 */
export type MatchFoundCallback<TMatch extends BaseMatch> = (match: TMatch) => void;

/**
 * Orchestrator callbacks
 */
export interface OrchestratorCallbacks<
  TPhase extends string,
  TTile extends BaseTile,
  TMatch extends BaseMatch
> {
  onPhaseChange: PhaseChangeCallback<TPhase>;
  onGridUpdate: GridUpdateCallback<TTile>;
  onMatchFound: MatchFoundCallback<TMatch>;
}
