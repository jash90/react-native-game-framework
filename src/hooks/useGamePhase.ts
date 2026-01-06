/**
 * Framework useGamePhase Hook
 * Generic phase management for games
 */

import { useCallback, useRef, useEffect } from 'react';

/**
 * Phase transition configuration
 */
export interface PhaseTransition<TPhase extends string> {
  from: TPhase | TPhase[] | '*';
  to: TPhase;
  condition?: () => boolean;
}

/**
 * Phase manager configuration
 */
export interface PhaseManagerConfig<TPhase extends string> {
  /** Initial phase */
  initialPhase: TPhase;
  /** Valid phase transitions (optional - if not provided, all transitions allowed) */
  transitions?: PhaseTransition<TPhase>[];
  /** Phases that count as "idle" (can start new actions) */
  idlePhases?: TPhase[];
  /** Phases that count as "terminal" (game over, etc.) */
  terminalPhases?: TPhase[];
  /** Phases that count as "paused" */
  pausedPhases?: TPhase[];
  /** Timeout for stuck phase recovery (ms) */
  stuckTimeout?: number;
  /** Callback when phase changes */
  onPhaseChange?: (from: TPhase, to: TPhase) => void;
}

/**
 * Phase state and controls
 */
export interface PhaseState<TPhase extends string> {
  /** Check if current phase is idle */
  isIdle: boolean;
  /** Check if current phase is terminal */
  isTerminal: boolean;
  /** Check if current phase is paused */
  isPaused: boolean;
  /** Check if transition to phase is allowed */
  canTransitionTo: (phase: TPhase) => boolean;
  /** Check if action is allowed in current phase */
  canPerformAction: () => boolean;
}

/**
 * Create phase state from current phase
 */
export function createPhaseState<TPhase extends string>(
  currentPhase: TPhase,
  config: PhaseManagerConfig<TPhase>
): PhaseState<TPhase> {
  const {
    idlePhases = [],
    terminalPhases = [],
    pausedPhases = [],
    transitions,
  } = config;

  const isIdle = idlePhases.includes(currentPhase);
  const isTerminal = terminalPhases.includes(currentPhase);
  const isPaused = pausedPhases.includes(currentPhase);

  const canTransitionTo = (targetPhase: TPhase): boolean => {
    if (!transitions) {
      return true; // All transitions allowed if not specified
    }

    return transitions.some((t) => {
      const fromMatches =
        t.from === '*' ||
        t.from === currentPhase ||
        (Array.isArray(t.from) && t.from.includes(currentPhase));

      return fromMatches && t.to === targetPhase && (t.condition?.() ?? true);
    });
  };

  const canPerformAction = (): boolean => {
    return isIdle && !isTerminal && !isPaused;
  };

  return {
    isIdle,
    isTerminal,
    isPaused,
    canTransitionTo,
    canPerformAction,
  };
}

/**
 * Hook for managing game phases with timeout recovery
 */
export function usePhaseRecovery<TPhase extends string>(
  currentPhase: TPhase,
  setPhase: (phase: TPhase) => void,
  config: {
    idlePhase: TPhase;
    terminalPhases: TPhase[];
    pausedPhases: TPhase[];
    stuckTimeout: number;
    onRecovery?: (fromPhase: TPhase) => void;
  }
) {
  const { idlePhase, terminalPhases, pausedPhases, stuckTimeout, onRecovery } = config;
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const phaseRef = useRef(currentPhase);

  // Update ref when phase changes
  phaseRef.current = currentPhase;

  // Clear timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const startRecoveryTimer = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      const phase = phaseRef.current;

      // Only recover from non-terminal, non-paused, non-idle phases
      if (
        !terminalPhases.includes(phase) &&
        !pausedPhases.includes(phase) &&
        phase !== idlePhase
      ) {
        onRecovery?.(phase);
        setPhase(idlePhase);
      }
    }, stuckTimeout);
  }, [idlePhase, terminalPhases, pausedPhases, stuckTimeout, setPhase, onRecovery]);

  const clearRecoveryTimer = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const forceRecover = useCallback(() => {
    clearRecoveryTimer();
    const phase = phaseRef.current;

    if (
      !terminalPhases.includes(phase) &&
      !pausedPhases.includes(phase) &&
      phase !== idlePhase
    ) {
      onRecovery?.(phase);
      setPhase(idlePhase);
    }
  }, [clearRecoveryTimer, idlePhase, terminalPhases, pausedPhases, setPhase, onRecovery]);

  return {
    startRecoveryTimer,
    clearRecoveryTimer,
    forceRecover,
  };
}

/**
 * Standard game phases type
 */
export type StandardGamePhase =
  | 'idle'
  | 'selecting'
  | 'processing'
  | 'animating'
  | 'paused'
  | 'gameOver';

/**
 * Default configuration for standard game phases
 */
export const STANDARD_PHASE_CONFIG: PhaseManagerConfig<StandardGamePhase> = {
  initialPhase: 'idle',
  idlePhases: ['idle', 'selecting'],
  terminalPhases: ['gameOver'],
  pausedPhases: ['paused'],
  stuckTimeout: 10000,
  transitions: [
    { from: 'idle', to: 'selecting' },
    { from: 'idle', to: 'processing' },
    { from: 'idle', to: 'paused' },
    { from: 'idle', to: 'gameOver' },
    { from: 'selecting', to: 'idle' },
    { from: 'selecting', to: 'processing' },
    { from: 'selecting', to: 'paused' },
    { from: 'processing', to: 'animating' },
    { from: 'processing', to: 'idle' },
    { from: 'processing', to: 'gameOver' },
    { from: 'animating', to: 'idle' },
    { from: 'animating', to: 'processing' },
    { from: 'animating', to: 'gameOver' },
    { from: 'paused', to: 'idle' },
    { from: 'paused', to: 'selecting' },
  ],
};
