/**
 * Framework Grid Types
 * Generic type definitions for grid-based games
 */

/**
 * Grid cell position
 */
export interface CellPosition {
  row: number;
  col: number;
}

/**
 * Generic tile interface - extend with game-specific data
 * @template TData - Game-specific tile data (e.g., letter, color, symbol)
 */
export interface BaseTile<TData = unknown> {
  id: string;
  position: CellPosition;
  isSelected: boolean;
  isAnimating: boolean;
  selectionOrder?: number;
  data: TData;
}

/**
 * Generic match result - extend with game-specific data
 * @template TData - Game-specific match data (e.g., word, pattern, combo)
 */
export interface BaseMatch<TData = unknown> {
  positions: CellPosition[];
  score: number;
  data: TData;
}

/**
 * Grid dimensions
 */
export interface GridDimensions {
  rows: number;
  cols: number;
}

/**
 * Direction types for match detection
 */
export type BaseDirection = 'horizontal' | 'vertical' | 'diagonal' | 'any';

/**
 * Neighbor direction offsets
 */
export const CARDINAL_DIRECTIONS = [
  [-1, 0],  // up
  [1, 0],   // down
  [0, -1],  // left
  [0, 1],   // right
] as const;

export const DIAGONAL_DIRECTIONS = [
  [-1, -1], // up-left
  [-1, 1],  // up-right
  [1, -1],  // down-left
  [1, 1],   // down-right
] as const;

export const ALL_DIRECTIONS = [
  ...CARDINAL_DIRECTIONS,
  ...DIAGONAL_DIRECTIONS,
] as const;

/**
 * Grid state snapshot for state management
 */
export interface GridState<TTile extends BaseTile> {
  grid: TTile[][];
  selectedCells: CellPosition[];
}

/**
 * Grid update result
 */
export interface GridUpdateResult<TTile extends BaseTile> {
  grid: TTile[][];
  changedPositions: CellPosition[];
}
