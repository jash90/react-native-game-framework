/**
 * Framework Services - Public API
 */

export type {
  BaseAnimationConfig,
  ValidationResult,
  ProcessingResult,
  PhaseCallbacks,
  BaseStateSnapshot,
  OrchestratorConfig,
  OrchestratorFactory,
} from './BaseOrchestrator';

export {
  BaseOrchestrator,
  DEFAULT_ANIMATION_CONFIG,
  DEFAULT_ORCHESTRATOR_CONFIG,
  createOrchestratorSingleton,
} from './BaseOrchestrator';
