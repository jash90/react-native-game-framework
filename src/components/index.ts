/**
 * Framework Components - Public API
 */

// BaseTile
export type {
  TileAnimationConfig,
  TileStyleConfig,
  BaseTileProps,
} from './BaseTile';

export {
  BaseTile,
  createTypedBaseTile,
  DEFAULT_TILE_ANIMATION,
  DEFAULT_TILE_STYLE,
} from './BaseTile';

// BaseGrid
export type {
  GridSizeConfig,
  GridDimensions,
  BaseGridProps,
} from './BaseGrid';

export {
  BaseGrid,
  createTypedBaseGrid,
  DEFAULT_GRID_SIZE_CONFIG,
  calculateGridDimensions,
  useGridDimensions,
} from './BaseGrid';
