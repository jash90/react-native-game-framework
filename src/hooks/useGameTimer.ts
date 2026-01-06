/**
 * Framework useGameTimer Hook
 * Generic countdown timer for games
 */

import { useEffect, useRef, useCallback, useState } from 'react';

/**
 * Timer configuration options
 */
export interface TimerConfig {
  /** Initial time in seconds */
  initialTime: number;
  /** Low time threshold in seconds */
  lowTimeThreshold?: number;
  /** Critical time threshold in seconds */
  criticalTimeThreshold?: number;
  /** Callback when timer reaches zero */
  onTimeUp?: () => void;
  /** Callback on each tick */
  onTick?: (remaining: number) => void;
}

/**
 * Timer state and controls
 */
export interface TimerState {
  /** Remaining time in seconds */
  timeRemaining: number;
  /** Formatted time string (M:SS) */
  formattedTime: string;
  /** Whether timer is currently running */
  isRunning: boolean;
  /** Whether time is in low threshold */
  isLowTime: boolean;
  /** Whether time is in critical threshold */
  isCriticalTime: boolean;
  /** Start the timer */
  start: () => void;
  /** Pause the timer */
  pause: () => void;
  /** Resume the timer */
  resume: () => void;
  /** Reset the timer to initial value */
  reset: (newTime?: number) => void;
  /** Add time to the timer */
  addTime: (seconds: number) => void;
}

/**
 * Format time as M:SS
 */
function formatTime(seconds: number): string {
  const mins = Math.floor(Math.max(0, seconds) / 60);
  const secs = Math.max(0, seconds) % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Generic game timer hook
 * @param config - Timer configuration
 * @returns Timer state and controls
 */
export function useGameTimer(config: TimerConfig): TimerState {
  const {
    initialTime,
    lowTimeThreshold = 30,
    criticalTimeThreshold = 10,
    onTimeUp,
    onTick,
  } = config;

  const [timeRemaining, setTimeRemaining] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onTimeUpRef = useRef(onTimeUp);
  const onTickRef = useRef(onTick);

  // Keep refs updated
  onTimeUpRef.current = onTimeUp;
  onTickRef.current = onTick;

  // Clear interval helper
  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Timer tick effect
  useEffect(() => {
    clearTimer();

    if (isRunning && timeRemaining > 0) {
      intervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          const newTime = prev - 1;

          // Notify on tick
          onTickRef.current?.(newTime);

          // Check for time up
          if (newTime <= 0) {
            onTimeUpRef.current?.();
            return 0;
          }

          return newTime;
        });
      }, 1000);
    }

    return clearTimer;
  }, [isRunning, clearTimer]);

  // Stop timer when time reaches 0
  useEffect(() => {
    if (timeRemaining <= 0 && isRunning) {
      setIsRunning(false);
    }
  }, [timeRemaining, isRunning]);

  // Control functions
  const start = useCallback(() => {
    setIsRunning(true);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const resume = useCallback(() => {
    if (timeRemaining > 0) {
      setIsRunning(true);
    }
  }, [timeRemaining]);

  const reset = useCallback((newTime?: number) => {
    setTimeRemaining(newTime ?? initialTime);
    setIsRunning(false);
  }, [initialTime]);

  const addTime = useCallback((seconds: number) => {
    setTimeRemaining((prev) => Math.max(0, prev + seconds));
  }, []);

  return {
    timeRemaining,
    formattedTime: formatTime(timeRemaining),
    isRunning,
    isLowTime: timeRemaining <= lowTimeThreshold && timeRemaining > 0,
    isCriticalTime: timeRemaining <= criticalTimeThreshold && timeRemaining > 0,
    start,
    pause,
    resume,
    reset,
    addTime,
  };
}

/**
 * Simple hook that integrates with Zustand store
 * Use when timer state is managed by the store
 */
export interface StoreTimerConfig<TStore> {
  /** Get time remaining from store */
  getTimeRemaining: (store: TStore) => number;
  /** Get is timer running from store */
  getIsRunning: (store: TStore) => boolean;
  /** Get phase to check for pause/gameOver */
  getPhase: (store: TStore) => string;
  /** Tick action on store */
  tick: (store: TStore) => void;
  /** Phases that should stop the timer */
  pausePhases?: string[];
  /** Low time threshold */
  lowTimeThreshold?: number;
  /** Critical time threshold */
  criticalTimeThreshold?: number;
}

/**
 * Create a timer hook that integrates with a Zustand store
 */
export function createStoreTimer<TStore>(
  useStore: {
    (selector: (state: TStore) => unknown): unknown;
    getState: () => TStore;
  },
  config: StoreTimerConfig<TStore>
) {
  const {
    getTimeRemaining,
    getIsRunning,
    getPhase,
    tick,
    pausePhases = ['gameOver', 'paused'],
    lowTimeThreshold = 30,
    criticalTimeThreshold = 10,
  } = config;

  return function useStoreTimer() {
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const store = useStore.getState();
    const timeRemaining = getTimeRemaining(store);
    const isRunning = getIsRunning(store);
    const phase = getPhase(store);

    useEffect(() => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      if (isRunning && !pausePhases.includes(phase)) {
        intervalRef.current = setInterval(() => {
          tick(useStore.getState());
        }, 1000);
      }

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      };
    }, [isRunning, phase]);

    return {
      timeRemaining,
      formattedTime: formatTime(timeRemaining),
      isRunning,
      isLowTime: timeRemaining <= lowTimeThreshold && timeRemaining > 0,
      isCriticalTime: timeRemaining <= criticalTimeThreshold && timeRemaining > 0,
    };
  };
}
