/**
 * Framework Game Store Factory
 * Creates Zustand stores with common game state and actions
 */

import { create, type StateCreator, type StoreApi, type UseBoundStore } from 'zustand';
import type { BaseTile, CellPosition } from '../types/grid.types';
import type {
  BaseGamePhase,
  BaseGameState,
  BaseGameActions,
  BlockedAction,
} from '../types/game.types';
import {
  updateTileSelection,
  updateGridWithStructuralSharing,
  clearGridSelection,
} from '../utils/structuralSharing';

/**
 * Options for creating a game store
 */
export interface CreateGameStoreOptions<
  TTile extends BaseTile,
  TPhase extends string,
  TGameOverReason,
  TExtendedState,
  TExtendedActions
> {
  /**
   * Initial extended state
   */
  initialState: TExtendedState;

  /**
   * Create extended actions
   * @param set - Zustand set function
   * @param get - Zustand get function
   * @param baseActions - Base actions provided by framework
   */
  createActions: (
    set: StoreApi<GameStoreState<TTile, TPhase, TGameOverReason, TExtendedState, TExtendedActions>>['setState'],
    get: () => GameStoreState<TTile, TPhase, TGameOverReason, TExtendedState, TExtendedActions>,
    baseActions: BaseGameActions<TPhase>
  ) => TExtendedActions;

  /**
   * Initial phase (defaults to 'idle')
   */
  initialPhase?: TPhase;

  /**
   * Initial game over reason (defaults to null)
   */
  initialGameOverReason?: TGameOverReason;
}

/**
 * Combined state type for game store
 */
export type GameStoreState<
  TTile extends BaseTile,
  TPhase extends string,
  TGameOverReason,
  TExtendedState,
  TExtendedActions
> = BaseGameState<TTile, TPhase, TGameOverReason> &
  TExtendedState &
  BaseGameActions<TPhase> &
  TExtendedActions;

/**
 * Create a game store with base state/actions and custom extensions
 */
export function createGameStore<
  TTile extends BaseTile,
  TPhase extends string = BaseGamePhase,
  TGameOverReason = null,
  TExtendedState extends Record<string, unknown> = Record<string, never>,
  TExtendedActions extends Record<string, unknown> = Record<string, never>
>(
  options: CreateGameStoreOptions<TTile, TPhase, TGameOverReason, TExtendedState, TExtendedActions>
): UseBoundStore<StoreApi<GameStoreState<TTile, TPhase, TGameOverReason, TExtendedState, TExtendedActions>>> {
  const {
    initialState,
    createActions,
    initialPhase = 'idle' as TPhase,
    initialGameOverReason = null as TGameOverReason,
  } = options;

  type State = GameStoreState<TTile, TPhase, TGameOverReason, TExtendedState, TExtendedActions>;

  const storeCreator: StateCreator<State> = (set, get) => {
    // Create base actions
    const baseActions: BaseGameActions<TPhase> = {
      initGame: () => {
        // Override in extended actions
        set({ isInitialized: true } as Partial<State>);
      },

      resetGame: () => {
        get().initGame();
      },

      pauseGame: () => {
        const { phase } = get();
        const pausablePhases: string[] = ['idle', 'selecting'];

        if (pausablePhases.includes(phase)) {
          set({
            previousPhase: phase,
            phase: 'paused' as TPhase,
          } as Partial<State>);
        }
      },

      resumeGame: () => {
        const { previousPhase } = get();
        if (previousPhase) {
          set({
            phase: previousPhase,
            previousPhase: null,
          } as Partial<State>);
        } else {
          set({
            phase: initialPhase,
            previousPhase: null,
          } as Partial<State>);
        }
      },

      setPhase: (phase: TPhase) => {
        set({ phase } as Partial<State>);
      },

      clearSelection: () => {
        const { grid, phase } = get();

        if (phase !== 'idle') {
          return;
        }

        const clearedGrid = clearGridSelection(grid);

        set({
          grid: clearedGrid,
          selectedCells: [],
        } as Partial<State>);
      },

      setReady: (ready: boolean) => {
        set({ isReady: ready } as Partial<State>);

        if (ready) {
          const { lastBlockedAction } = get();
          if (lastBlockedAction?.reason?.includes('loading') ||
              lastBlockedAction?.reason?.includes('Loading')) {
            set({ lastBlockedAction: null } as Partial<State>);
          }
        }
      },

      setHighScore: (score: number) => {
        set({ highScore: score } as Partial<State>);
      },

      setBlockedAction: (type: string, reason: string) => {
        set({
          lastBlockedAction: {
            type,
            reason,
            timestamp: Date.now(),
          },
        } as Partial<State>);
      },

      clearBlockedAction: () => {
        set({ lastBlockedAction: null } as Partial<State>);
      },

      forceRecoverPhase: () => {
        const { phase } = get();
        const terminalPhases: string[] = ['idle', 'paused', 'gameOver'];

        if (!terminalPhases.includes(phase)) {
          set({
            phase: initialPhase,
            lastBlockedAction: null,
          } as Partial<State>);
        }
      },
    };

    // Create extended actions with access to base actions
    const extendedActions = createActions(set, get, baseActions);

    // Combine base state, extended state, base actions, and extended actions
    return {
      // Base state
      grid: [] as TTile[][],
      selectedCells: [],
      score: 0,
      highScore: 0,
      combo: 0,
      phase: initialPhase,
      previousPhase: null,
      isInitialized: false,
      validationError: null,
      lastBlockedAction: null,
      isReady: false,
      gameOverReason: initialGameOverReason,

      // Extended state
      ...initialState,

      // Base actions
      ...baseActions,

      // Extended actions (may override base actions)
      ...extendedActions,
    } as State;
  };

  return create<State>(storeCreator);
}

/**
 * Helper: Update grid with structural sharing for optimized re-renders
 */
export function createGridUpdater<TTile extends BaseTile>() {
  return (oldGrid: TTile[][], newGrid: TTile[][]): TTile[][] => {
    return updateGridWithStructuralSharing(oldGrid, newGrid);
  };
}

/**
 * Helper: Update selection in grid
 */
export function createSelectionUpdater<TTile extends BaseTile>() {
  return (
    grid: TTile[][],
    selectedCells: CellPosition[],
    getOrder: (positions: CellPosition[], pos: CellPosition) => number
  ): TTile[][] => {
    const selectedSet = new Set(
      selectedCells.map(pos => `${pos.row},${pos.col}`)
    );

    return grid.map((row, rowIndex) =>
      row.map((tile, colIndex) => {
        const key = `${rowIndex},${colIndex}`;
        const isSelected = selectedSet.has(key);
        const order = isSelected
          ? getOrder(selectedCells, { row: rowIndex, col: colIndex })
          : undefined;

        return updateTileSelection(tile, isSelected, order);
      })
    );
  };
}

/**
 * Type helper for extracting store state type
 */
export type ExtractStoreState<T> = T extends UseBoundStore<StoreApi<infer S>> ? S : never;
