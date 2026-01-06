/**
 * Framework Structural Sharing
 * Zustand optimization utilities for grid state management
 */

import type { BaseTile, CellPosition } from '../types/grid.types';

/**
 * Tile comparator function type
 */
export type TileComparator<TTile extends BaseTile> = (a: TTile, b: TTile) => boolean;

/**
 * Default tile comparator - checks common properties
 */
export function defaultTileComparator<TTile extends BaseTile>(
  a: TTile,
  b: TTile
): boolean {
  return (
    a.id === b.id &&
    a.isSelected === b.isSelected &&
    a.isAnimating === b.isAnimating &&
    a.selectionOrder === b.selectionOrder
  );
}

/**
 * Update tile selection - preserves reference if no change needed
 */
export function updateTileSelection<TTile extends BaseTile>(
  tile: TTile,
  isSelected: boolean,
  selectionOrder: number | undefined
): TTile {
  // Preserve reference if no change - prevents unnecessary re-renders
  if (tile.isSelected === isSelected && tile.selectionOrder === selectionOrder) {
    return tile;
  }
  return {
    ...tile,
    isSelected,
    selectionOrder,
  };
}

/**
 * Update tile animating state - preserves reference if no change
 */
export function updateTileAnimating<TTile extends BaseTile>(
  tile: TTile,
  isAnimating: boolean
): TTile {
  if (tile.isAnimating === isAnimating) {
    return tile;
  }
  return {
    ...tile,
    isAnimating,
  };
}

/**
 * Structural sharing for grid updates
 * Only creates new row arrays for changed rows
 */
export function updateGridWithStructuralSharing<TTile extends BaseTile>(
  oldGrid: TTile[][],
  newGrid: TTile[][],
  comparator: TileComparator<TTile> = defaultTileComparator
): TTile[][] {
  // Handle empty old grid
  if (oldGrid.length === 0) {
    return newGrid.map(row => [...row]);
  }

  // Handle size mismatch
  if (oldGrid.length !== newGrid.length) {
    return newGrid.map(row => [...row]);
  }

  return newGrid.map((newRow, rowIndex) => {
    const oldRow = oldGrid[rowIndex];

    // Handle row size mismatch
    if (!oldRow || oldRow.length !== newRow.length) {
      return [...newRow];
    }

    // Check if row has any changes
    const hasChanges = newRow.some((tile, colIndex) => {
      const oldTile = oldRow[colIndex];
      return !oldTile || !comparator(tile, oldTile);
    });

    // Preserve row reference if unchanged
    return hasChanges ? [...newRow] : oldRow;
  });
}

/**
 * Update grid with selection changes
 * Optimized for selection operations
 */
export function updateGridSelection<TTile extends BaseTile>(
  grid: TTile[][],
  selectedCells: CellPosition[],
  getSelectionOrder: (positions: CellPosition[], pos: CellPosition) => number
): TTile[][] {
  const selectedSet = new Set(
    selectedCells.map(pos => `${pos.row},${pos.col}`)
  );

  return grid.map((row, rowIndex) =>
    row.map((tile, colIndex) => {
      const key = `${rowIndex},${colIndex}`;
      const isSelected = selectedSet.has(key);
      const order = isSelected
        ? getSelectionOrder(selectedCells, { row: rowIndex, col: colIndex })
        : undefined;

      return updateTileSelection(tile, isSelected, order);
    })
  );
}

/**
 * Clear all selections from grid
 */
export function clearGridSelection<TTile extends BaseTile>(
  grid: TTile[][]
): TTile[][] {
  return grid.map(row =>
    row.map(tile => updateTileSelection(tile, false, undefined))
  );
}

/**
 * Clear all animations from grid
 */
export function clearGridAnimations<TTile extends BaseTile>(
  grid: TTile[][]
): TTile[][] {
  return grid.map(row =>
    row.map(tile => updateTileAnimating(tile, false))
  );
}

/**
 * Update tiles at specific positions
 */
export function updateTilesAtPositions<TTile extends BaseTile>(
  grid: TTile[][],
  positions: CellPosition[],
  updater: (tile: TTile) => TTile
): TTile[][] {
  const positionSet = new Set(
    positions.map(pos => `${pos.row},${pos.col}`)
  );

  return grid.map((row, rowIndex) =>
    row.map((tile, colIndex) => {
      const key = `${rowIndex},${colIndex}`;
      return positionSet.has(key) ? updater(tile) : tile;
    })
  );
}

/**
 * Replace tiles at specific positions with new tiles
 */
export function replaceTilesAtPositions<TTile extends BaseTile>(
  grid: TTile[][],
  replacements: Map<string, TTile>
): TTile[][] {
  return grid.map((row, rowIndex) =>
    row.map((tile, colIndex) => {
      const key = `${rowIndex},${colIndex}`;
      return replacements.get(key) ?? tile;
    })
  );
}

/**
 * Create memoized grid selector for Zustand
 */
export function createGridSelector<TState, TTile extends BaseTile>(
  getGrid: (state: TState) => TTile[][]
) {
  let previousGrid: TTile[][] = [];
  let previousResult: TTile[][] = [];

  return (state: TState): TTile[][] => {
    const currentGrid = getGrid(state);

    // Reference equality check
    if (currentGrid === previousGrid) {
      return previousResult;
    }

    // Deep equality check for rows
    if (
      previousGrid.length === currentGrid.length &&
      currentGrid.every((row, i) => row === previousGrid[i])
    ) {
      previousGrid = currentGrid;
      return previousResult;
    }

    previousGrid = currentGrid;
    previousResult = currentGrid;
    return currentGrid;
  };
}
