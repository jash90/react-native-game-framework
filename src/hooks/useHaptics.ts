/**
 * useHaptics Hook
 *
 * React hook for haptic feedback using HapticsService.
 */

import { useCallback } from 'react';
import { hapticsService, type HapticStyle } from '../services/HapticsService';

export interface UseHapticsReturn {
  /** Trigger haptic with specific style */
  trigger: (style: HapticStyle) => void;
  /** Light tap - for UI button presses */
  tap: () => void;
  /** Selection feedback */
  select: () => void;
  /** Success feedback */
  success: () => void;
  /** Error feedback */
  error: () => void;
  /** Warning feedback */
  warning: () => void;
  /** Medium impact */
  impact: () => void;
  /** Heavy impact */
  heavyImpact: () => void;
  /** Combo haptic (escalating) */
  combo: (level: number) => void;
  /** Score haptic */
  score: (points: number) => void;
  /** Match haptic (for grid games) */
  match: (count: number) => void;
  /** Game over haptic */
  gameOver: (isWin: boolean) => void;
  /** Countdown haptic */
  countdown: (secondsLeft: number) => void;
  /** New high score haptic */
  newHighScore: () => void;
  /** Set haptics enabled */
  setEnabled: (enabled: boolean) => void;
  /** Check if haptics are enabled */
  isEnabled: boolean;
}

/**
 * Hook for haptic feedback
 *
 * @example
 * ```tsx
 * const { tap, success, combo, setEnabled } = useHaptics();
 *
 * // UI interaction
 * const handlePress = () => {
 *   tap();
 *   // ... do something
 * };
 *
 * // Game events
 * const handleMatch = (matchCount: number) => {
 *   combo(matchCount);
 * };
 *
 * const handleSuccess = () => {
 *   success();
 * };
 * ```
 */
export function useHaptics(): UseHapticsReturn {
  const trigger = useCallback((style: HapticStyle) => {
    hapticsService.trigger(style);
  }, []);

  const tap = useCallback(() => {
    hapticsService.tap();
  }, []);

  const select = useCallback(() => {
    hapticsService.select();
  }, []);

  const success = useCallback(() => {
    hapticsService.success();
  }, []);

  const error = useCallback(() => {
    hapticsService.error();
  }, []);

  const warning = useCallback(() => {
    hapticsService.warning();
  }, []);

  const impact = useCallback(() => {
    hapticsService.impact();
  }, []);

  const heavyImpact = useCallback(() => {
    hapticsService.heavyImpact();
  }, []);

  const combo = useCallback((level: number) => {
    hapticsService.combo(level);
  }, []);

  const score = useCallback((points: number) => {
    hapticsService.score(points);
  }, []);

  const match = useCallback((count: number) => {
    hapticsService.match(count);
  }, []);

  const gameOver = useCallback((isWin: boolean) => {
    hapticsService.gameOver(isWin);
  }, []);

  const countdown = useCallback((secondsLeft: number) => {
    hapticsService.countdown(secondsLeft);
  }, []);

  const newHighScore = useCallback(() => {
    hapticsService.newHighScore();
  }, []);

  const setEnabled = useCallback((enabled: boolean) => {
    hapticsService.setEnabled(enabled);
  }, []);

  return {
    trigger,
    tap,
    select,
    success,
    error,
    warning,
    impact,
    heavyImpact,
    combo,
    score,
    match,
    gameOver,
    countdown,
    newHighScore,
    setEnabled,
    isEnabled: hapticsService.isEnabled(),
  };
}
