/**
 * Framework useSelection Hook
 * Generic selection management for grid-based games
 */

import { useCallback, useMemo } from 'react';
import type { CellPosition, BaseTile } from '../types/grid.types';
import { positionsEqual, isPositionInArray, areAdjacent, getCellKey } from '../utils/gridHelpers';

/**
 * Selection configuration
 */
export interface SelectionConfig {
  /** Minimum selection length */
  minLength?: number;
  /** Maximum selection length (null for unlimited) */
  maxLength?: number | null;
  /** Require adjacent cells for selection */
  requireAdjacent?: boolean;
  /** Include diagonal adjacency */
  includeDiagonals?: boolean;
  /** Allow deselecting any cell (vs. only last selected) */
  allowAnyDeselect?: boolean;
  /** Allow selecting the same cell multiple times */
  allowReselect?: boolean;
}

/**
 * Default selection configuration
 */
export const DEFAULT_SELECTION_CONFIG: Required<SelectionConfig> = {
  minLength: 3,
  maxLength: null,
  requireAdjacent: true,
  includeDiagonals: true,
  allowAnyDeselect: false,
  allowReselect: false,
};

/**
 * Selection validation result
 */
export interface SelectionValidation {
  canSelect: boolean;
  reason?: string;
}

/**
 * Selection state and controls
 */
export interface SelectionState {
  /** Currently selected positions */
  selectedCells: CellPosition[];
  /** Number of selected cells */
  selectionCount: number;
  /** Check if a position is selected */
  isSelected: (position: CellPosition) => boolean;
  /** Get selection order for a position (1-based, 0 if not selected) */
  getSelectionOrder: (position: CellPosition) => number;
  /** Check if selection meets minimum length */
  meetsMinLength: boolean;
  /** Check if selection is at maximum length */
  atMaxLength: boolean;
  /** Validate if a position can be selected */
  validateSelection: (position: CellPosition) => SelectionValidation;
  /** Toggle selection of a position */
  toggleSelection: (position: CellPosition) => CellPosition[];
  /** Clear all selections */
  clearSelection: () => CellPosition[];
  /** Build data string from selection */
  buildSelectionString: <T>(
    grid: BaseTile<T>[][],
    extractor: (tile: BaseTile<T>) => string
  ) => string;
}

/**
 * Create selection utilities
 */
export function createSelectionUtils(
  selectedCells: CellPosition[],
  config: SelectionConfig = {}
): Omit<SelectionState, 'selectedCells'> {
  const mergedConfig = { ...DEFAULT_SELECTION_CONFIG, ...config };
  const {
    minLength,
    maxLength,
    requireAdjacent,
    includeDiagonals,
    allowAnyDeselect,
    allowReselect,
  } = mergedConfig;

  const selectionCount = selectedCells.length;
  const meetsMinLength = selectionCount >= minLength;
  const atMaxLength = maxLength !== null && selectionCount >= maxLength;

  const isSelected = (position: CellPosition): boolean => {
    return isPositionInArray(selectedCells, position);
  };

  const getSelectionOrder = (position: CellPosition): number => {
    const index = selectedCells.findIndex((p) => positionsEqual(p, position));
    return index >= 0 ? index + 1 : 0;
  };

  const validateSelection = (position: CellPosition): SelectionValidation => {
    // Check if already selected
    if (isSelected(position)) {
      if (allowAnyDeselect) {
        return { canSelect: true };
      }

      // Only allow deselecting if it's the last selected or allows any deselect
      const lastSelected = selectedCells[selectedCells.length - 1];
      if (lastSelected && positionsEqual(position, lastSelected)) {
        return { canSelect: true };
      }

      return {
        canSelect: false,
        reason: 'Can only deselect the last selected cell',
      };
    }

    // Check if not allowing reselect and already in selection
    if (!allowReselect && isSelected(position)) {
      return {
        canSelect: false,
        reason: 'Cell is already selected',
      };
    }

    // Check max length
    if (atMaxLength) {
      return {
        canSelect: false,
        reason: 'Maximum selection length reached',
      };
    }

    // Check adjacency requirement
    if (requireAdjacent && selectedCells.length > 0) {
      const lastSelected = selectedCells[selectedCells.length - 1];
      if (!areAdjacent(lastSelected, position, includeDiagonals)) {
        return {
          canSelect: false,
          reason: 'Cell must be adjacent to the last selected cell',
        };
      }
    }

    return { canSelect: true };
  };

  const toggleSelection = (position: CellPosition): CellPosition[] => {
    const validation = validateSelection(position);
    if (!validation.canSelect) {
      return selectedCells; // Return unchanged
    }

    if (isSelected(position)) {
      if (allowAnyDeselect) {
        // Remove this position and all after it
        const index = selectedCells.findIndex((p) => positionsEqual(p, position));
        return selectedCells.slice(0, index);
      } else {
        // Remove only if it's the last one
        return selectedCells.slice(0, -1);
      }
    } else {
      return [...selectedCells, position];
    }
  };

  const clearSelection = (): CellPosition[] => {
    return [];
  };

  const buildSelectionString = <T>(
    grid: BaseTile<T>[][],
    extractor: (tile: BaseTile<T>) => string
  ): string => {
    return selectedCells
      .map((pos) => {
        const tile = grid[pos.row]?.[pos.col];
        return tile ? extractor(tile) : '';
      })
      .join('');
  };

  return {
    selectionCount,
    meetsMinLength,
    atMaxLength,
    isSelected,
    getSelectionOrder,
    validateSelection,
    toggleSelection,
    clearSelection,
    buildSelectionString,
  };
}

/**
 * Hook for managing selection state
 */
export function useSelection(
  selectedCells: CellPosition[],
  config: SelectionConfig = {}
): SelectionState {
  const utils = useMemo(
    () => createSelectionUtils(selectedCells, config),
    [selectedCells, config]
  );

  return {
    selectedCells,
    ...utils,
  };
}

/**
 * Create selection key set for fast lookup
 */
export function createSelectionSet(selectedCells: CellPosition[]): Set<string> {
  return new Set(selectedCells.map(getCellKey));
}

/**
 * Check if position is in selection set
 */
export function isInSelectionSet(position: CellPosition, selectionSet: Set<string>): boolean {
  return selectionSet.has(getCellKey(position));
}
