/**
 * Framework Utils - Public API
 */

// Grid helpers
export {
  positionsEqual,
  isPositionInArray,
  getSelectionOrder,
  getCellKey,
  parseCellKey,
  isValidPosition,
  areAdjacent,
  getNeighbors,
  manhattanDistance,
  euclideanDistance,
  getTileAt,
  buildSelectionData,
  createEmptyGrid,
  cloneGrid,
  deepCloneGrid,
  forEachPosition,
  mapPositions,
  findPositions,
  generateTileId,
  getGridDimensions,
} from './gridHelpers';

// Structural sharing
export type { TileComparator } from './structuralSharing';
export {
  defaultTileComparator,
  updateTileSelection,
  updateTileAnimating,
  updateGridWithStructuralSharing,
  updateGridSelection,
  clearGridSelection,
  clearGridAnimations,
  updateTilesAtPositions,
  replaceTilesAtPositions,
  createGridSelector,
} from './structuralSharing';
