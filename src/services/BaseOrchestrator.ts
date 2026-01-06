/**
 * Framework BaseOrchestrator
 * Abstract base class for game flow orchestration
 * Separates orchestration logic from state management
 */

import type { CellPosition, BaseTile, BaseMatch } from '../types/grid.types';

/**
 * Animation timing configuration
 */
export interface BaseAnimationConfig {
  /** Delay after match detection (ms) */
  matchDelay: number;
  /** Delay after clearing matched tiles (ms) */
  clearDelay: number;
  /** Delay after cascade/gravity (ms) */
  cascadeDelay: number;
}

/**
 * Default animation timings
 */
export const DEFAULT_ANIMATION_CONFIG: BaseAnimationConfig = {
  matchDelay: 300,
  clearDelay: 300,
  cascadeDelay: 300,
};

/**
 * Generic validation result
 */
export interface ValidationResult<TError = string> {
  isValid: boolean;
  error: TError | null;
}

/**
 * Generic processing result
 */
export interface ProcessingResult<
  TTile extends BaseTile = BaseTile,
  TMatch extends BaseMatch = BaseMatch,
  TStats = unknown
> {
  success: boolean;
  score: number;
  newGrid: TTile[][];
  hasMovesLeft: boolean;
  match: TMatch | null;
  stats: TStats;
}

/**
 * Phase callbacks for state updates during processing
 */
export interface PhaseCallbacks<
  TPhase extends string = string,
  TTile extends BaseTile = BaseTile,
  TMatch extends BaseMatch = BaseMatch
> {
  /** Called when phase changes */
  onPhaseChange: (phase: TPhase) => void;
  /** Called when grid updates */
  onGridUpdate: (grid: TTile[][]) => void;
  /** Called when a match is found */
  onMatchFound: (match: TMatch) => void;
}

/**
 * Base state snapshot for processing
 */
export interface BaseStateSnapshot {
  /** Currently selected positions */
  selectedPositions: CellPosition[];
  /** Current score */
  score: number;
  /** Current combo multiplier */
  combo: number;
}

/**
 * Orchestrator configuration
 */
export interface OrchestratorConfig<TAnimConfig extends BaseAnimationConfig = BaseAnimationConfig> {
  /** Animation timing configuration */
  animation: TAnimConfig;
  /** Minimum valid moves required to continue */
  minValidMoves?: number;
}

/**
 * Default orchestrator configuration
 */
export const DEFAULT_ORCHESTRATOR_CONFIG: OrchestratorConfig = {
  animation: DEFAULT_ANIMATION_CONFIG,
  minValidMoves: 1,
};

/**
 * Abstract BaseOrchestrator
 * Provides common orchestration patterns for grid-based games
 */
export abstract class BaseOrchestrator<
  TTile extends BaseTile = BaseTile,
  TMatch extends BaseMatch = BaseMatch,
  TPhase extends string = string,
  TStateSnapshot extends BaseStateSnapshot = BaseStateSnapshot,
  TStats = unknown,
  TAnimConfig extends BaseAnimationConfig = BaseAnimationConfig
> {
  protected animationConfig: TAnimConfig;
  protected minValidMoves: number;

  constructor(config: Partial<OrchestratorConfig<TAnimConfig>> = {}) {
    const defaultAnim = DEFAULT_ANIMATION_CONFIG as TAnimConfig;
    this.animationConfig = {
      ...defaultAnim,
      ...(config.animation ?? {}),
    } as TAnimConfig;
    this.minValidMoves = config.minValidMoves ?? 1;
  }

  // ============================================
  // IMPLEMENTED METHODS (Common functionality)
  // ============================================

  /**
   * Delay helper for animation timing
   */
  protected delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Get current animation configuration
   */
  getAnimationConfig(): TAnimConfig {
    return { ...this.animationConfig };
  }

  /**
   * Update animation configuration
   */
  setAnimationConfig(config: Partial<TAnimConfig>): void {
    this.animationConfig = { ...this.animationConfig, ...config };
  }

  /**
   * Get minimum valid moves threshold
   */
  getMinValidMoves(): number {
    return this.minValidMoves;
  }

  /**
   * Set minimum valid moves threshold
   */
  setMinValidMoves(count: number): void {
    this.minValidMoves = Math.max(1, count);
  }

  /**
   * Check if phase allows user interaction
   */
  canInteract(phase: TPhase, interactivePhases: TPhase[]): boolean {
    return interactivePhases.includes(phase);
  }

  /**
   * Check if game is in a playing state
   */
  isPlaying(phase: TPhase, terminalPhases: TPhase[]): boolean {
    return !terminalPhases.includes(phase);
  }

  /**
   * Execute animation sequence with phases
   */
  protected async executeAnimationSequence<TResult>(
    phases: Array<{
      phase: TPhase;
      action: () => void | Promise<void>;
      delay: number;
    }>,
    onPhaseChange: (phase: TPhase) => void,
    finalResult: () => TResult
  ): Promise<TResult> {
    for (const step of phases) {
      onPhaseChange(step.phase);
      await step.action();
      if (step.delay > 0) {
        await this.delay(step.delay);
      }
    }
    return finalResult();
  }

  // ============================================
  // ABSTRACT METHODS (To be implemented by subclasses)
  // ============================================

  /**
   * Validate a selection before processing
   */
  abstract validateSelection(
    state: TStateSnapshot
  ): ValidationResult;

  /**
   * Process a valid selection through the game flow
   * Orchestrates: validation → matching → clearing → cascading → completion
   */
  abstract processSelection(
    state: TStateSnapshot,
    callbacks: PhaseCallbacks<TPhase, TTile, TMatch>
  ): Promise<ProcessingResult<TTile, TMatch, TStats>>;

  /**
   * Initialize a new game
   */
  abstract initializeGame(): TTile[][];

  /**
   * Check if the game has valid moves remaining
   */
  abstract hasValidMoves(): boolean;

  /**
   * Get the idle phase for this game
   */
  abstract getIdlePhase(): TPhase;

  /**
   * Get the game over phase for this game
   */
  abstract getGameOverPhase(): TPhase;

  /**
   * Get all interactive phases (phases that allow user input)
   */
  abstract getInteractivePhases(): TPhase[];

  /**
   * Get all terminal phases (game over states)
   */
  abstract getTerminalPhases(): TPhase[];
}

/**
 * Orchestrator factory function type
 */
export type OrchestratorFactory<
  TOrchestrator extends BaseOrchestrator,
  TConfig extends Partial<OrchestratorConfig> = Partial<OrchestratorConfig>
> = (config?: TConfig) => TOrchestrator;

/**
 * Create singleton pattern helpers for orchestrators
 */
export function createOrchestratorSingleton<
  TOrchestrator extends BaseOrchestrator,
  TConfig extends Partial<OrchestratorConfig>
>(
  OrchestratorClass: new (config?: TConfig) => TOrchestrator
): {
  getInstance: (config?: TConfig) => TOrchestrator;
  resetInstance: () => void;
  createInstance: (config?: TConfig) => TOrchestrator;
} {
  let instance: TOrchestrator | null = null;

  return {
    getInstance(config?: TConfig): TOrchestrator {
      if (!instance) {
        instance = new OrchestratorClass(config);
      } else if (config?.animation) {
        instance.setAnimationConfig(config.animation);
      }
      return instance;
    },

    resetInstance(): void {
      instance = null;
    },

    createInstance(config?: TConfig): TOrchestrator {
      return new OrchestratorClass(config);
    },
  };
}
