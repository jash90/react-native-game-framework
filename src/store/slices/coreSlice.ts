/**
 * Core Game Slice
 *
 * Core game state: phase, score, combo, time.
 */

import { type StateCreator } from 'zustand';

export type GamePhase = 'idle' | 'ready' | 'playing' | 'paused' | 'gameOver' | 'animating';

export interface CoreState {
  /** Current game phase */
  phase: GamePhase;
  /** Current score */
  score: number;
  /** High score */
  highScore: number;
  /** Current combo count */
  combo: number;
  /** Max combo achieved this game */
  maxCombo: number;
  /** Time remaining (for countdown) or elapsed (for countup) */
  time: number;
  /** Is new high score */
  isNewHighScore: boolean;
}

export interface CoreActions {
  /** Set game phase */
  setPhase: (phase: GamePhase) => void;
  /** Start the game */
  startGame: () => void;
  /** Pause the game */
  pauseGame: () => void;
  /** Resume the game */
  resumeGame: () => void;
  /** End the game */
  endGame: () => void;
  /** Reset the game */
  resetGame: () => void;
  /** Add score */
  addScore: (points: number) => void;
  /** Set score directly */
  setScore: (score: number) => void;
  /** Increment combo */
  incrementCombo: () => void;
  /** Reset combo */
  resetCombo: () => void;
  /** Set time */
  setTime: (time: number) => void;
  /** Decrement time */
  decrementTime: () => void;
  /** Set high score */
  setHighScore: (score: number) => void;
}

export type CoreSlice = CoreState & CoreActions;

export const initialCoreState: CoreState = {
  phase: 'idle',
  score: 0,
  highScore: 0,
  combo: 0,
  maxCombo: 0,
  time: 0,
  isNewHighScore: false,
};

/**
 * Create core slice
 */
export const createCoreSlice: StateCreator<CoreSlice, [], [], CoreSlice> = (set, get) => ({
  ...initialCoreState,

  setPhase: (phase) => set({ phase }),

  startGame: () =>
    set({
      phase: 'playing',
      score: 0,
      combo: 0,
      maxCombo: 0,
      isNewHighScore: false,
    }),

  pauseGame: () => {
    const { phase } = get();
    if (phase === 'playing') {
      set({ phase: 'paused' });
    }
  },

  resumeGame: () => {
    const { phase } = get();
    if (phase === 'paused') {
      set({ phase: 'playing' });
    }
  },

  endGame: () => {
    const { score, highScore } = get();
    const isNewHighScore = score > highScore;
    set({
      phase: 'gameOver',
      highScore: isNewHighScore ? score : highScore,
      isNewHighScore,
    });
  },

  resetGame: () =>
    set({
      ...initialCoreState,
      highScore: get().highScore, // Preserve high score
    }),

  addScore: (points) =>
    set((state) => ({
      score: state.score + points,
    })),

  setScore: (score) => set({ score }),

  incrementCombo: () =>
    set((state) => {
      const newCombo = state.combo + 1;
      return {
        combo: newCombo,
        maxCombo: Math.max(state.maxCombo, newCombo),
      };
    }),

  resetCombo: () => set({ combo: 0 }),

  setTime: (time) => set({ time }),

  decrementTime: () =>
    set((state) => ({
      time: Math.max(0, state.time - 1),
    })),

  setHighScore: (highScore) => set({ highScore }),
});
