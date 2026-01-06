/**
 * Haptics Service
 *
 * Haptic feedback service using expo-haptics.
 * Provides standardized haptic patterns for game events.
 */

import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export type HapticStyle = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' | 'selection';

export interface HapticsConfig {
  /** Enable haptics globally */
  enabled?: boolean;
}

const DEFAULT_CONFIG: HapticsConfig = {
  enabled: true,
};

/**
 * Haptics Service
 *
 * @example
 * ```tsx
 * // Initialize
 * const hapticsService = HapticsService.getInstance();
 *
 * // Basic haptics
 * hapticsService.trigger('light');
 * hapticsService.trigger('success');
 *
 * // Game-specific patterns
 * hapticsService.tap();           // Light tap for UI interactions
 * hapticsService.select();        // Selection feedback
 * hapticsService.success();       // Success notification
 * hapticsService.error();         // Error notification
 * hapticsService.impact();        // Heavy impact for game events
 * ```
 */
export class HapticsService {
  private static instance: HapticsService;
  private config: HapticsConfig;
  private isSupported: boolean;

  private constructor() {
    this.config = { ...DEFAULT_CONFIG };
    // Haptics only supported on iOS and Android
    this.isSupported = Platform.OS === 'ios' || Platform.OS === 'android';
  }

  /**
   * Get singleton instance
   */
  static getInstance(): HapticsService {
    if (!HapticsService.instance) {
      HapticsService.instance = new HapticsService();
    }
    return HapticsService.instance;
  }

  /**
   * Update configuration
   */
  setConfig(config: Partial<HapticsConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Get current configuration
   */
  getConfig(): HapticsConfig {
    return { ...this.config };
  }

  /**
   * Check if haptics are enabled and supported
   */
  private canTrigger(): boolean {
    return this.isSupported && (this.config.enabled ?? true);
  }

  /**
   * Trigger haptic feedback with a specific style
   */
  async trigger(style: HapticStyle): Promise<void> {
    if (!this.canTrigger()) return;

    try {
      switch (style) {
        case 'light':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case 'medium':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          break;
        case 'heavy':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          break;
        case 'success':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          break;
        case 'warning':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          break;
        case 'error':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          break;
        case 'selection':
          await Haptics.selectionAsync();
          break;
      }
    } catch (error) {
      // Silently fail - haptics are non-critical
    }
  }

  // ============================================
  // Convenience Methods for Common Game Events
  // ============================================

  /**
   * Light tap - for UI button presses
   */
  tap(): void {
    this.trigger('light');
  }

  /**
   * Selection feedback - for selecting items
   */
  select(): void {
    this.trigger('selection');
  }

  /**
   * Success feedback - for successful actions
   */
  success(): void {
    this.trigger('success');
  }

  /**
   * Error feedback - for invalid actions
   */
  error(): void {
    this.trigger('error');
  }

  /**
   * Warning feedback - for warnings
   */
  warning(): void {
    this.trigger('warning');
  }

  /**
   * Medium impact - for game interactions
   */
  impact(): void {
    this.trigger('medium');
  }

  /**
   * Heavy impact - for significant game events
   */
  heavyImpact(): void {
    this.trigger('heavy');
  }

  // ============================================
  // Game-Specific Haptic Patterns
  // ============================================

  /**
   * Combo haptic - escalating feedback for combos
   */
  async combo(level: number): Promise<void> {
    if (!this.canTrigger()) return;

    try {
      if (level <= 2) {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } else if (level <= 4) {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } else {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }
    } catch (error) {
      // Silently fail
    }
  }

  /**
   * Score haptic - for point scoring
   */
  async score(points: number): Promise<void> {
    if (!this.canTrigger()) return;

    try {
      if (points >= 1000) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else if (points >= 500) {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      } else if (points >= 100) {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } else {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch (error) {
      // Silently fail
    }
  }

  /**
   * Match haptic - for matching items (grid games)
   */
  async match(count: number): Promise<void> {
    if (!this.canTrigger()) return;

    try {
      if (count >= 5) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else if (count >= 4) {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      } else {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    } catch (error) {
      // Silently fail
    }
  }

  /**
   * Game over haptic
   */
  async gameOver(isWin: boolean): Promise<void> {
    if (!this.canTrigger()) return;

    try {
      if (isWin) {
        // Victory pattern: double success
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        await new Promise((resolve) => setTimeout(resolve, 200));
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        // Defeat pattern: error
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } catch (error) {
      // Silently fail
    }
  }

  /**
   * Countdown haptic - for timer warnings
   */
  async countdown(secondsLeft: number): Promise<void> {
    if (!this.canTrigger()) return;

    try {
      if (secondsLeft <= 3) {
        // Critical - heavy
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      } else if (secondsLeft <= 10) {
        // Warning - medium
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    } catch (error) {
      // Silently fail
    }
  }

  /**
   * New high score haptic
   */
  async newHighScore(): Promise<void> {
    if (!this.canTrigger()) return;

    try {
      // Celebratory pattern
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await new Promise((resolve) => setTimeout(resolve, 150));
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      await new Promise((resolve) => setTimeout(resolve, 150));
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      // Silently fail
    }
  }

  /**
   * Set enabled state
   */
  setEnabled(enabled: boolean): void {
    this.config.enabled = enabled;
  }

  /**
   * Check if enabled
   */
  isEnabled(): boolean {
    return this.isSupported && (this.config.enabled ?? true);
  }
}

// Export singleton instance
export const hapticsService = HapticsService.getInstance();
