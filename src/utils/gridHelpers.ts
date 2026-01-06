/**
 * Framework Grid Helpers
 * Utility functions for grid operations
 */

import type {
  CellPosition,
  BaseTile,
  GridDimensions,
} from '../types/grid.types';
import { ALL_DIRECTIONS, CARDINAL_DIRECTIONS } from '../types/grid.types';

/**
 * Check if two positions are equal
 */
export function positionsEqual(a: CellPosition, b: CellPosition): boolean {
  return a.row === b.row && a.col === b.col;
}

/**
 * Check if position exists in array
 */
export function isPositionInArray(
  positions: CellPosition[],
  pos: CellPosition
): boolean {
  return positions.some(p => positionsEqual(p, pos));
}

/**
 * Get selection order (1-based) for position in array
 */
export function getSelectionOrder(
  positions: CellPosition[],
  pos: CellPosition
): number {
  const index = positions.findIndex(p => positionsEqual(p, pos));
  return index >= 0 ? index + 1 : 0;
}

/**
 * Create unique key for cell position
 */
export function getCellKey(position: CellPosition): string {
  return `${position.row},${position.col}`;
}

/**
 * Parse cell key back to position
 */
export function parseCellKey(key: string): CellPosition {
  const [row, col] = key.split(',').map(Number);
  return { row, col };
}

/**
 * Check if position is valid within grid bounds
 */
export function isValidPosition(
  position: CellPosition,
  dimensions: GridDimensions
): boolean {
  return (
    position.row >= 0 &&
    position.row < dimensions.rows &&
    position.col >= 0 &&
    position.col < dimensions.cols
  );
}

/**
 * Check if two positions are adjacent (including diagonals)
 */
export function areAdjacent(
  pos1: CellPosition,
  pos2: CellPosition,
  includeDiagonals = true
): boolean {
  const rowDiff = Math.abs(pos1.row - pos2.row);
  const colDiff = Math.abs(pos1.col - pos2.col);

  if (rowDiff === 0 && colDiff === 0) return false;

  if (includeDiagonals) {
    return rowDiff <= 1 && colDiff <= 1;
  }

  return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
}

/**
 * Get neighboring positions
 */
export function getNeighbors(
  position: CellPosition,
  dimensions: GridDimensions,
  includeDiagonals = true
): CellPosition[] {
  const directions = includeDiagonals ? ALL_DIRECTIONS : CARDINAL_DIRECTIONS;
  const neighbors: CellPosition[] = [];

  for (const [dr, dc] of directions) {
    const newPos: CellPosition = {
      row: position.row + dr,
      col: position.col + dc,
    };
    if (isValidPosition(newPos, dimensions)) {
      neighbors.push(newPos);
    }
  }

  return neighbors;
}

/**
 * Calculate Manhattan distance between positions
 */
export function manhattanDistance(
  pos1: CellPosition,
  pos2: CellPosition
): number {
  return Math.abs(pos1.row - pos2.row) + Math.abs(pos1.col - pos2.col);
}

/**
 * Calculate Euclidean distance between positions
 */
export function euclideanDistance(
  pos1: CellPosition,
  pos2: CellPosition
): number {
  const dx = pos1.col - pos2.col;
  const dy = pos1.row - pos2.row;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Get tile at position from grid
 */
export function getTileAt<TTile extends BaseTile>(
  grid: TTile[][],
  position: CellPosition
): TTile | null {
  const row = grid[position.row];
  if (!row) return null;
  return row[position.col] ?? null;
}

/**
 * Build data string from selected positions (e.g., word from letters)
 */
export function buildSelectionData<TTile extends BaseTile, TResult>(
  grid: TTile[][],
  positions: CellPosition[],
  extractor: (tile: TTile) => TResult,
  joiner: (items: TResult[]) => string = (items) => items.map(String).join('')
): string {
  const items = positions.map(pos => {
    const tile = getTileAt(grid, pos);
    if (!tile) throw new Error(`No tile at position ${getCellKey(pos)}`);
    return extractor(tile);
  });
  return joiner(items);
}

/**
 * Create empty grid with dimensions
 */
export function createEmptyGrid<TTile extends BaseTile>(
  dimensions: GridDimensions,
  createTile: (row: number, col: number) => TTile
): TTile[][] {
  return Array.from({ length: dimensions.rows }, (_, row) =>
    Array.from({ length: dimensions.cols }, (_, col) => createTile(row, col))
  );
}

/**
 * Clone grid (shallow clone of structure, tiles are referenced)
 */
export function cloneGrid<TTile extends BaseTile>(grid: TTile[][]): TTile[][] {
  return grid.map(row => [...row]);
}

/**
 * Deep clone grid (creates new tile objects)
 */
export function deepCloneGrid<TTile extends BaseTile>(grid: TTile[][]): TTile[][] {
  return grid.map(row => row.map(tile => ({ ...tile })));
}

/**
 * Iterate over grid positions
 */
export function forEachPosition(
  dimensions: GridDimensions,
  callback: (position: CellPosition) => void
): void {
  for (let row = 0; row < dimensions.rows; row++) {
    for (let col = 0; col < dimensions.cols; col++) {
      callback({ row, col });
    }
  }
}

/**
 * Map over grid positions
 */
export function mapPositions<T>(
  dimensions: GridDimensions,
  callback: (position: CellPosition) => T
): T[][] {
  return Array.from({ length: dimensions.rows }, (_, row) =>
    Array.from({ length: dimensions.cols }, (_, col) => callback({ row, col }))
  );
}

/**
 * Find positions matching predicate
 */
export function findPositions<TTile extends BaseTile>(
  grid: TTile[][],
  predicate: (tile: TTile, position: CellPosition) => boolean
): CellPosition[] {
  const positions: CellPosition[] = [];

  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[row].length; col++) {
      const position = { row, col };
      if (predicate(grid[row][col], position)) {
        positions.push(position);
      }
    }
  }

  return positions;
}

/**
 * Generate unique tile ID
 */
export function generateTileId(counter: number): string {
  return `tile-${counter}`;
}

/**
 * Get grid dimensions from grid
 */
export function getGridDimensions<TTile extends BaseTile>(
  grid: TTile[][]
): GridDimensions {
  return {
    rows: grid.length,
    cols: grid[0]?.length ?? 0,
  };
}
