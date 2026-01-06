/**
 * Grid Module
 *
 * Optional grid-based game utilities. Import this module only if your game
 * uses a grid-based mechanic (tile matching, puzzle games, etc.).
 *
 * @example
 * ```tsx
 * // Import grid utilities
 * import { BaseGridManager, BaseGrid, BaseTile } from 'react-native-game-framework/grid';
 * // or
 * import * as Grid from 'react-native-game-framework/grid';
 *
 * // Use in your game
 * class MyGridManager extends BaseGridManager<MyTile, MyMatch> {
 *   // ...
 * }
 * ```
 */

// Grid Manager
export { BaseGridManager } from '../core/BaseGridManager';

// Grid Components
export { BaseGrid, type BaseGridProps } from '../components/BaseGrid';
export { BaseTile, type BaseTileProps } from '../components/BaseTile';

// Grid Types
export type {
  Position,
  Tile,
  Match,
  GridState,
  GridMatch,
  GridTile,
} from '../types/grid.types';

// Grid Helpers
export {
  createEmptyGrid,
  getGridDimensions,
  getPosition,
  setPosition,
  mapGrid,
  filterGrid,
  flattenGrid,
  copyGrid,
  findInGrid,
  findAllInGrid,
  getNeighbors,
  getAdjacentPositions,
  isValidPosition,
  arePositionsEqual,
  manhattanDistance,
  chebyshevDistance,
} from '../utils/gridHelpers';

// Selection hook (grid-specific)
export {
  useSelection,
  createSelectionUtils,
  createSelectionSet,
  isInSelectionSet,
  DEFAULT_SELECTION_CONFIG,
  type SelectionConfig,
  type SelectionValidation,
  type SelectionState,
} from '../hooks/useSelection';
