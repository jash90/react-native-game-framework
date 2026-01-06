/**
 * Framework BaseValidator
 * Abstract base class for game validation systems
 */

import type { CellPosition, BaseTile } from '../types/grid.types';

/**
 * Validation result interface
 */
export interface ValidationResult {
  isValid: boolean;
  reason?: string;
  data?: unknown;
}

/**
 * Selection validation result
 */
export interface SelectionValidationResult extends ValidationResult {
  canSelect: boolean;
  message?: string;
}

/**
 * Abstract base class for game validators
 * @template TTile - The tile type extending BaseTile
 */
export abstract class BaseValidator<TTile extends BaseTile = BaseTile> {
  // ==================== POSITION VALIDATION ====================

  /**
   * Validate if a position can be selected
   * @param position - Position to validate
   * @param grid - Current grid state
   * @param selectedPositions - Currently selected positions
   * @returns Validation result
   */
  abstract validateSelection(
    position: CellPosition,
    grid: TTile[][],
    selectedPositions: CellPosition[]
  ): SelectionValidationResult;

  /**
   * Validate if current selection can be submitted
   * @param selectedPositions - Currently selected positions
   * @param grid - Current grid state
   * @returns Validation result
   */
  abstract validateSubmission(
    selectedPositions: CellPosition[],
    grid: TTile[][]
  ): ValidationResult;

  // ==================== UTILITY METHODS ====================

  /**
   * Create a successful validation result
   */
  protected success(data?: unknown): ValidationResult {
    return { isValid: true, data };
  }

  /**
   * Create a failed validation result
   */
  protected failure(reason: string): ValidationResult {
    return { isValid: false, reason };
  }

  /**
   * Create a selection validation result
   */
  protected selectionResult(
    canSelect: boolean,
    message?: string
  ): SelectionValidationResult {
    return {
      isValid: canSelect,
      canSelect,
      message,
    };
  }

  /**
   * Check if position is within grid bounds
   */
  protected isWithinBounds(
    position: CellPosition,
    grid: TTile[][]
  ): boolean {
    const { row, col } = position;
    return (
      row >= 0 &&
      row < grid.length &&
      col >= 0 &&
      col < (grid[0]?.length ?? 0)
    );
  }

  /**
   * Get tile at position safely
   */
  protected getTileAt(
    position: CellPosition,
    grid: TTile[][]
  ): TTile | null {
    if (!this.isWithinBounds(position, grid)) {
      return null;
    }
    return grid[position.row][position.col];
  }

  /**
   * Check if position is already selected
   */
  protected isPositionSelected(
    position: CellPosition,
    selectedPositions: CellPosition[]
  ): boolean {
    return selectedPositions.some(
      (p) => p.row === position.row && p.col === position.col
    );
  }

  /**
   * Check if two positions are equal
   */
  protected positionsEqual(a: CellPosition, b: CellPosition): boolean {
    return a.row === b.row && a.col === b.col;
  }

  /**
   * Check if two positions are adjacent (8 directions)
   */
  protected areAdjacent(
    pos1: CellPosition,
    pos2: CellPosition,
    includeDiagonals: boolean = true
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
   * Get minimum selection length requirement
   */
  abstract getMinSelectionLength(): number;

  /**
   * Get maximum selection length (if any)
   */
  abstract getMaxSelectionLength(): number | null;
}
