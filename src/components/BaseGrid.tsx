/**
 * Framework BaseGrid Component
 * Generic grid component for grid-based games with responsive sizing
 */

import React, { memo, useMemo, useCallback } from 'react';
import { View, StyleSheet, ViewStyle, StyleProp, useWindowDimensions } from 'react-native';
import type { CellPosition, BaseTile } from '../types/grid.types';

/**
 * Grid sizing configuration
 */
export interface GridSizeConfig {
  /** Padding around the grid */
  padding: number;
  /** Estimated height used by non-grid UI elements */
  nonGridHeight: number;
  /** Maximum grid size in pixels */
  maxSize: number;
  /** Minimum grid size in pixels */
  minSize: number;
}

/**
 * Default grid sizing configuration
 */
export const DEFAULT_GRID_SIZE_CONFIG: GridSizeConfig = {
  padding: 20,
  nonGridHeight: 340,
  maxSize: 500,
  minSize: 240,
};

/**
 * Calculated grid dimensions
 */
export interface GridDimensions {
  /** Total grid size in pixels */
  gridSize: number;
  /** Individual tile size in pixels */
  tileSize: number;
  /** Number of columns */
  columns: number;
  /** Number of rows */
  rows: number;
}

/**
 * Props for BaseGrid component
 */
export interface BaseGridProps<T extends BaseTile = BaseTile> {
  /** 2D array of tiles */
  grid: T[][];
  /** Handler for tile press events */
  onTilePress: (position: CellPosition) => void;
  /** Render function for individual tiles */
  renderTile: (
    tile: T,
    tileSize: number,
    onPress: (position: CellPosition) => void
  ) => React.ReactNode;
  /** Custom style for the grid container */
  containerStyle?: StyleProp<ViewStyle>;
  /** Custom style for grid rows */
  rowStyle?: StyleProp<ViewStyle>;
  /** Loading state */
  isLoading?: boolean;
  /** Render function for loading state */
  renderLoading?: (gridSize: number) => React.ReactNode;
  /** Grid sizing configuration */
  sizeConfig?: Partial<GridSizeConfig>;
  /** Override grid size (if you want to control sizing externally) */
  overrideGridSize?: number;
  /** Test ID for the grid container */
  testID?: string;
}

/**
 * Calculate responsive grid dimensions
 */
export function calculateGridDimensions(
  screenWidth: number,
  screenHeight: number,
  gridColumns: number,
  gridRows: number,
  config: GridSizeConfig = DEFAULT_GRID_SIZE_CONFIG
): GridDimensions {
  const availableWidth = screenWidth - config.padding * 2;
  const availableHeight = screenHeight - config.nonGridHeight;

  // Use smaller of width/height to maintain square grid
  const maxGridSize = Math.min(availableWidth, availableHeight, config.maxSize);
  const gridSize = Math.max(maxGridSize, config.minSize);

  // Calculate tile size based on the larger dimension (for non-square grids)
  const maxDimension = Math.max(gridColumns, gridRows);
  const tileSize = gridSize / maxDimension;

  return {
    gridSize,
    tileSize,
    columns: gridColumns,
    rows: gridRows,
  };
}

/**
 * Hook for calculating grid dimensions
 */
export function useGridDimensions(
  gridColumns: number,
  gridRows: number,
  config?: Partial<GridSizeConfig>,
  overrideSize?: number
): GridDimensions {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  return useMemo(() => {
    if (overrideSize) {
      const maxDimension = Math.max(gridColumns, gridRows);
      return {
        gridSize: overrideSize,
        tileSize: overrideSize / maxDimension,
        columns: gridColumns,
        rows: gridRows,
      };
    }

    const mergedConfig = { ...DEFAULT_GRID_SIZE_CONFIG, ...config };
    return calculateGridDimensions(
      screenWidth,
      screenHeight,
      gridColumns,
      gridRows,
      mergedConfig
    );
  }, [screenWidth, screenHeight, gridColumns, gridRows, config, overrideSize]);
}

/**
 * BaseGrid Component
 * A generic, responsive grid component for grid-based games
 */
function BaseGridComponent<T extends BaseTile = BaseTile>({
  grid,
  onTilePress,
  renderTile,
  containerStyle,
  rowStyle,
  isLoading = false,
  renderLoading,
  sizeConfig,
  overrideGridSize,
  testID,
}: BaseGridProps<T>) {
  const gridRows = grid.length;
  const gridColumns = grid[0]?.length ?? 0;

  const dimensions = useGridDimensions(
    gridColumns,
    gridRows,
    sizeConfig,
    overrideGridSize
  );

  const containerStyles = useMemo(
    () => [
      styles.container,
      {
        width: dimensions.gridSize,
        height: (dimensions.gridSize / Math.max(gridColumns, 1)) * gridRows,
      },
      containerStyle,
    ],
    [dimensions.gridSize, gridColumns, gridRows, containerStyle]
  );

  const handleTilePress = useCallback(
    (position: CellPosition) => {
      onTilePress(position);
    },
    [onTilePress]
  );

  // Show loading state
  if (isLoading || grid.length === 0) {
    if (renderLoading) {
      return (
        <View style={containerStyles} testID={testID}>
          {renderLoading(dimensions.gridSize)}
        </View>
      );
    }

    return (
      <View style={containerStyles} testID={testID}>
        <View style={styles.loading} />
      </View>
    );
  }

  return (
    <View style={containerStyles} testID={testID}>
      {grid.map((row, rowIndex) => (
        <View key={rowIndex} style={[styles.row, rowStyle]}>
          {row.map((tile) =>
            renderTile(tile, dimensions.tileSize, handleTilePress)
          )}
        </View>
      ))}
    </View>
  );
}

/**
 * Memoized BaseGrid component
 */
export const BaseGrid = memo(BaseGridComponent) as typeof BaseGridComponent;

/**
 * Create a typed BaseGrid component for a specific tile type
 */
export function createTypedBaseGrid<T extends BaseTile>() {
  return memo(BaseGridComponent<T>) as React.MemoExoticComponent<
    typeof BaseGridComponent<T>
  >;
}

const styles = StyleSheet.create({
  container: {
    // Dynamic sizing applied via inline styles
  },
  row: {
    flexDirection: 'row',
  },
  loading: {
    flex: 1,
    borderRadius: 8,
  },
});
