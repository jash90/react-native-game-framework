/**
 * Framework BaseGridManager
 * Abstract base class for grid-based game managers
 */

import type {
  BaseTile,
  BaseMatch,
  CellPosition,
  GridDimensions,
} from '../types/grid.types';
import {
  areAdjacent,
  isValidPosition,
  getNeighbors,
  getTileAt,
  getCellKey,
  cloneGrid,
  deepCloneGrid,
  forEachPosition,
  generateTileId,
} from '../utils/gridHelpers';

/**
 * Configuration for BaseGridManager
 */
export interface BaseGridManagerConfig {
  rows: number;
  cols: number;
}

/**
 * Abstract base class for grid-based game managers
 * @template TTile - The tile type extending BaseTile
 * @template TMatch - The match type extending BaseMatch
 * @template TConfig - The configuration type
 */
export abstract class BaseGridManager<
  TTile extends BaseTile,
  TMatch extends BaseMatch,
  TConfig extends BaseGridManagerConfig = BaseGridManagerConfig
> {
  protected grid: TTile[][];
  protected readonly config: TConfig;
  protected idCounter: number;

  constructor(config: TConfig) {
    this.config = config;
    this.grid = [];
    this.idCounter = 0;
  }

  // ==================== GRID DIMENSIONS ====================

  /**
   * Get grid dimensions
   */
  getDimensions(): GridDimensions {
    return {
      rows: this.config.rows,
      cols: this.config.cols,
    };
  }

  /**
   * Get number of rows
   */
  getRows(): number {
    return this.config.rows;
  }

  /**
   * Get number of columns
   */
  getCols(): number {
    return this.config.cols;
  }

  // ==================== GRID ACCESS ====================

  /**
   * Get current grid state
   */
  getGrid(): TTile[][] {
    return this.grid;
  }

  /**
   * Get tile at position
   */
  getTileAt(position: CellPosition): TTile | null {
    return getTileAt(this.grid, position);
  }

  /**
   * Check if position is valid within grid bounds
   */
  isValidPosition(position: CellPosition): boolean {
    return isValidPosition(position, this.getDimensions());
  }

  /**
   * Clone grid (shallow - tiles are referenced)
   */
  cloneGrid(): TTile[][] {
    return cloneGrid(this.grid);
  }

  /**
   * Deep clone grid (creates new tile objects)
   */
  deepCloneGrid(): TTile[][] {
    return deepCloneGrid(this.grid);
  }

  // ==================== POSITION UTILITIES ====================

  /**
   * Check if two positions are adjacent (8 directions including diagonals)
   */
  areAdjacent(pos1: CellPosition, pos2: CellPosition, includeDiagonals = true): boolean {
    return areAdjacent(pos1, pos2, includeDiagonals);
  }

  /**
   * Get neighboring positions
   */
  getNeighbors(position: CellPosition, includeDiagonals = true): CellPosition[] {
    return getNeighbors(position, this.getDimensions(), includeDiagonals);
  }

  /**
   * Get unique key for cell position
   */
  getCellKey(position: CellPosition): string {
    return getCellKey(position);
  }

  // ==================== TILE MANAGEMENT ====================

  /**
   * Generate unique tile ID
   */
  protected generateTileId(): string {
    return generateTileId(++this.idCounter);
  }

  /**
   * Reset ID counter (useful for testing or reinitialization)
   */
  protected resetIdCounter(): void {
    this.idCounter = 0;
  }

  /**
   * Iterate over all grid positions
   */
  protected forEachPosition(callback: (position: CellPosition) => void): void {
    forEachPosition(this.getDimensions(), callback);
  }

  /**
   * Set grid directly (use with caution)
   */
  protected setGrid(grid: TTile[][]): void {
    this.grid = grid;
  }

  // ==================== SELECTION UTILITIES ====================

  /**
   * Update tile selection state
   */
  updateTileSelection(
    position: CellPosition,
    isSelected: boolean,
    selectionOrder?: number
  ): void {
    const tile = this.getTileAt(position);
    if (tile) {
      this.grid[position.row][position.col] = {
        ...tile,
        isSelected,
        selectionOrder,
      };
    }
  }

  /**
   * Clear all selections from grid
   */
  clearAllSelections(): void {
    this.forEachPosition((position) => {
      const tile = this.getTileAt(position);
      if (tile && tile.isSelected) {
        this.grid[position.row][position.col] = {
          ...tile,
          isSelected: false,
          selectionOrder: undefined,
        };
      }
    });
  }

  /**
   * Get all selected positions in order
   */
  getSelectedPositions(): CellPosition[] {
    const selected: Array<{ position: CellPosition; order: number }> = [];

    this.forEachPosition((position) => {
      const tile = this.getTileAt(position);
      if (tile?.isSelected && tile.selectionOrder !== undefined) {
        selected.push({ position, order: tile.selectionOrder });
      }
    });

    return selected
      .sort((a, b) => a.order - b.order)
      .map((s) => s.position);
  }

  // ==================== ABSTRACT METHODS ====================

  /**
   * Initialize the grid with starting state
   * @returns The initialized grid
   */
  abstract initialize(...args: unknown[]): TTile[][];

  /**
   * Create a new tile at the specified position
   * @param row - Row index
   * @param col - Column index
   * @returns New tile instance
   */
  abstract createTile(row: number, col: number): TTile;

  /**
   * Find all matches in the current grid
   * @returns Array of matches found
   */
  abstract findMatches(): TMatch[];

  /**
   * Check if there are any valid moves available
   * @returns True if valid moves exist
   */
  abstract hasValidMoves(): boolean;

  /**
   * Clear matched positions from the grid
   * @param matches - Matches to clear
   * @returns Set of cleared position keys
   */
  abstract clearMatches(matches: TMatch[]): Set<string>;

  /**
   * Apply gravity - tiles fall down to fill gaps
   * @returns Positions of moved tiles
   */
  abstract applyGravity(): CellPosition[];
}
