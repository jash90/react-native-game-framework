/**
 * React Native Game Framework - Public API
 *
 * Universal framework for building mobile games with React Native.
 * Supports grid-based games, casual games, puzzle games, and more.
 *
 * @example
 * ```typescript
 * import {
 *   // Config
 *   createGameConfig,
 *   GameConfigProvider,
 *   useGameConfig,
 *
 *   // Screens
 *   GameScreen,
 *   MenuScreen,
 *   SettingsScreen,
 *
 *   // Theme
 *   ThemeProvider,
 *   useTheme,
 *
 *   // Store
 *   createGameStore,
 *   createCoreSlice,
 *   createUISlice,
 *
 *   // Hooks
 *   useSound,
 *   useHaptics,
 * } from 'react-native-game-framework';
 *
 * // Create game config
 * const config = createGameConfig({
 *   id: 'my-game',
 *   name: 'My Game',
 *   features: { sound: true, haptics: true },
 * });
 *
 * // Wrap your app
 * <GameConfigProvider config={config}>
 *   <ThemeProvider>
 *     <GameScreen
 *       renderGameView={() => <MyGameView />}
 *       phase={phase}
 *       onPause={pause}
 *       onResume={resume}
 *       onRestart={restart}
 *       onQuit={quit}
 *     />
 *   </ThemeProvider>
 * </GameConfigProvider>
 * ```
 */

// =============================================================================
// THEME SYSTEM
// =============================================================================

export type {
  ThemeColors,
  ThemeTypography,
  ThemeSpacing,
  ThemeBorderRadius,
  ThemeShadows,
  ThemeAnimations,
  Theme,
} from './theme';

export {
  defaultTheme,
  createTheme,
  ThemeProvider,
  useTheme,
} from './theme';

// =============================================================================
// CONFIGURATION
// =============================================================================

export type {
  GameFeatures,
  TimerConfig as GameTimerConfig,
  ScoringConfig,
  AudioConfig,
  DisplayConfig,
  GameConfig,
  GamePreset,
} from './config';

export {
  DEFAULT_FEATURES,
  DEFAULT_TIMER_CONFIG,
  DEFAULT_SCORING_CONFIG,
  DEFAULT_AUDIO_CONFIG,
  DEFAULT_DISPLAY_CONFIG,
  DEFAULT_GAME_CONFIG,
  createGameConfig,
  GamePresets,
  GameConfigProvider,
  useGameConfig,
  useFeatureEnabled,
} from './config';

// =============================================================================
// SCREEN TEMPLATES
// =============================================================================

export type {
  BaseScreenProps,
  GameScreenProps,
  MenuItem,
  MenuScreenProps,
  SettingsToggle,
  SettingsSelect,
  SettingsItem,
  SettingsSection,
  SettingsScreenProps,
} from './screens';

export {
  BaseScreen,
  GameScreen,
  MenuScreen,
  SettingsScreen,
} from './screens';

// =============================================================================
// UI COMPONENTS
// =============================================================================

export type {
  ButtonVariant,
  ButtonSize,
  ButtonProps,
  MenuButtonProps,
  IconButtonProps,
  ScoreDisplayProps,
  TimerDisplayProps,
  ProgressBarProps,
  CardProps,
} from './components/ui';

export {
  Button,
  MenuButton,
  IconButton,
  ScoreDisplay,
  TimerDisplay,
  ProgressBar,
  Card,
} from './components/ui';

// =============================================================================
// OVERLAYS
// =============================================================================

export type {
  ModalProps,
  PauseOverlayProps,
  GameOverOverlayProps,
  ConfirmDialogProps,
} from './components/overlays';

export {
  Modal,
  PauseOverlay,
  GameOverOverlay,
  ConfirmDialog,
} from './components/overlays';

// =============================================================================
// SERVICES
// =============================================================================

export {
  SoundService,
  HapticsService,
  StorageService,
} from './services';

// =============================================================================
// HOOKS
// =============================================================================

// Timer hooks
export type {
  TimerConfig,
  TimerState,
  StoreTimerConfig,
} from './hooks';

export {
  useGameTimer,
  createStoreTimer,
} from './hooks';

// Phase hooks
export type {
  PhaseTransition,
  PhaseManagerConfig,
  PhaseState,
  StandardGamePhase,
} from './hooks';

export {
  createPhaseState,
  usePhaseRecovery,
  STANDARD_PHASE_CONFIG,
} from './hooks';

// Selection hooks
export type {
  SelectionConfig,
  SelectionValidation,
  SelectionState,
} from './hooks';

export {
  createSelectionUtils,
  useSelection,
  createSelectionSet,
  isInSelectionSet,
  DEFAULT_SELECTION_CONFIG,
} from './hooks';

// Sound/Haptics/Settings/Modal hooks
export type {
  UseSoundOptions,
  UseSoundReturn,
  UseHapticsOptions,
  UseHapticsReturn,
  UseSettingsOptions,
  UseSettingsReturn,
  ModalState,
  UseModalReturn,
  UseModalsReturn,
} from './hooks';

export {
  useSound,
  useHaptics,
  useSettings,
  useModal,
  useModals,
} from './hooks';

// =============================================================================
// STORE
// =============================================================================

export type {
  CreateGameStoreOptions,
  GameStoreState,
  ExtractStoreState,
} from './store';

export {
  createGameStore,
  createGridUpdater,
  createSelectionUpdater,
} from './store';

// Store slices
export type {
  GamePhase,
  CoreState,
  CoreActions,
  CoreSlice,
  ModalType,
  Toast,
  UIState,
  UIActions,
  UISlice,
  SettingsState,
  SettingsActions,
  SettingsSlice,
} from './store/slices';

export {
  createCoreSlice,
  initialCoreState,
  createUISlice,
  initialUIState,
  createSettingsSlice,
  initialSettingsState,
} from './store/slices';

// =============================================================================
// GRID TYPES (for grid-based games)
// =============================================================================

export type {
  CellPosition,
  BaseTile,
  BaseMatch,
  GridDimensions,
  BaseDirection,
  GridState,
  GridUpdateResult,
} from './types';

export type {
  BaseGamePhase,
  BaseGameOverReason,
  BlockedAction,
  BaseGameState,
  BaseGameActions,
  BaseGameConfig,
  BaseGameStats,
  AnimationConfig,
  PhaseChangeCallback,
  GridUpdateCallback,
  MatchFoundCallback,
  OrchestratorCallbacks,
} from './types';

export {
  CARDINAL_DIRECTIONS,
  DIAGONAL_DIRECTIONS,
  ALL_DIRECTIONS,
  DEFAULT_BASE_CONFIG,
  DEFAULT_ANIMATION_CONFIG,
} from './types';

// =============================================================================
// CORE (for grid-based games)
// =============================================================================

export type {
  BaseGridManagerConfig,
  BaseScoreResult,
  BaseScoreConfig,
  ValidationResult,
  SelectionValidationResult,
} from './core';

export {
  BaseGridManager,
  BaseScoreCalculator,
  DEFAULT_SCORE_CONFIG,
  BaseValidator,
} from './core';

// =============================================================================
// GRID UTILITIES (for grid-based games)
// =============================================================================

export type { TileComparator } from './utils';

export {
  // Grid helpers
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
  // Structural sharing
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
} from './utils';

// =============================================================================
// ORCHESTRATOR (for grid-based games)
// =============================================================================

export type {
  BaseAnimationConfig,
  ValidationResult as OrchestratorValidationResult,
  ProcessingResult,
  PhaseCallbacks,
  BaseStateSnapshot,
  OrchestratorConfig,
  OrchestratorFactory,
} from './services';

export {
  BaseOrchestrator,
  DEFAULT_ANIMATION_CONFIG as DEFAULT_ORCHESTRATOR_ANIMATION_CONFIG,
  DEFAULT_ORCHESTRATOR_CONFIG,
  createOrchestratorSingleton,
} from './services';

// =============================================================================
// GRID COMPONENTS
// =============================================================================

export type {
  TileAnimationConfig,
  TileStyleConfig,
  BaseTileProps,
  GridSizeConfig,
  GridDimensions as ComponentGridDimensions,
  BaseGridProps,
} from './components';

export {
  BaseTile as BaseTileComponent,
  createTypedBaseTile,
  DEFAULT_TILE_ANIMATION,
  DEFAULT_TILE_STYLE,
  BaseGrid as BaseGridComponent,
  createTypedBaseGrid,
  DEFAULT_GRID_SIZE_CONFIG,
  calculateGridDimensions,
  useGridDimensions,
} from './components';

// =============================================================================
// GRID SUBMODULE (optional import)
// Usage: import * as Grid from 'react-native-game-framework/grid'
// =============================================================================

export * as Grid from './grid';
