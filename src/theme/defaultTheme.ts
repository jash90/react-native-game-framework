/**
 * Default Game Theme
 *
 * Modern, clean theme suitable for most games.
 * Can be customized or replaced entirely.
 */

import type { GameTheme } from './types';

export const defaultTheme: GameTheme = {
  name: 'default',
  dark: false,

  colors: {
    // Primary - Vibrant blue
    primary: '#3B82F6',
    primaryDark: '#2563EB',
    primaryLight: '#60A5FA',

    // Secondary - Purple accent
    secondary: '#8B5CF6',
    secondaryDark: '#7C3AED',
    secondaryLight: '#A78BFA',

    // Background
    background: '#F8FAFC',
    backgroundSecondary: '#F1F5F9',
    backgroundTertiary: '#E2E8F0',

    // Surface
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',

    // Text
    text: '#1E293B',
    textSecondary: '#64748B',
    textTertiary: '#94A3B8',
    textInverse: '#FFFFFF',

    // Status
    success: '#22C55E',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',

    // Game-specific
    scoreText: '#1E293B',
    timerText: '#1E293B',
    timerLow: '#F59E0B',
    timerCritical: '#EF4444',
    comboText: '#8B5CF6',

    // Overlay
    overlay: 'rgba(0, 0, 0, 0.5)',
    overlayDark: 'rgba(0, 0, 0, 0.75)',

    // Border
    border: '#E2E8F0',
    borderLight: '#F1F5F9',

    // Disabled
    disabled: '#CBD5E1',
    disabledText: '#94A3B8',
  },

  typography: {
    fontFamily: 'System',
    fontFamilyBold: 'System',
    fontFamilyMono: 'monospace',

    fontSize: {
      xs: 10,
      sm: 12,
      md: 14,
      lg: 16,
      xl: 20,
      xxl: 28,
      xxxl: 36,
    },

    fontWeight: {
      regular: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
    },

    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.75,
    },
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },

  borderRadius: {
    none: 0,
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },

  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 6,
    },
  },

  animations: {
    duration: {
      instant: 100,
      fast: 200,
      normal: 300,
      slow: 500,
    },

    easing: {
      easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
      easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
      easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
      bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    },
  },
};

/**
 * Dark theme variant
 */
export const darkTheme: GameTheme = {
  ...defaultTheme,
  name: 'dark',
  dark: true,

  colors: {
    // Primary - Same vibrant blue
    primary: '#3B82F6',
    primaryDark: '#2563EB',
    primaryLight: '#60A5FA',

    // Secondary
    secondary: '#8B5CF6',
    secondaryDark: '#7C3AED',
    secondaryLight: '#A78BFA',

    // Background - Dark
    background: '#0F172A',
    backgroundSecondary: '#1E293B',
    backgroundTertiary: '#334155',

    // Surface
    surface: '#1E293B',
    surfaceElevated: '#334155',

    // Text - Light on dark
    text: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textTertiary: '#94A3B8',
    textInverse: '#0F172A',

    // Status
    success: '#22C55E',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',

    // Game-specific
    scoreText: '#F8FAFC',
    timerText: '#F8FAFC',
    timerLow: '#F59E0B',
    timerCritical: '#EF4444',
    comboText: '#A78BFA',

    // Overlay
    overlay: 'rgba(0, 0, 0, 0.7)',
    overlayDark: 'rgba(0, 0, 0, 0.85)',

    // Border
    border: '#334155',
    borderLight: '#475569',

    // Disabled
    disabled: '#475569',
    disabledText: '#64748B',
  },
};

/**
 * Create a custom theme by merging with defaults
 */
export function createTheme(overrides: Partial<GameTheme>): GameTheme {
  return {
    ...defaultTheme,
    ...overrides,
    colors: { ...defaultTheme.colors, ...overrides.colors },
    typography: { ...defaultTheme.typography, ...overrides.typography },
    spacing: { ...defaultTheme.spacing, ...overrides.spacing },
    borderRadius: { ...defaultTheme.borderRadius, ...overrides.borderRadius },
    shadows: { ...defaultTheme.shadows, ...overrides.shadows },
    animations: { ...defaultTheme.animations, ...overrides.animations },
  };
}
