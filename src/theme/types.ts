/**
 * Theme System - Type Definitions
 */

export interface ThemeColors {
  // Primary
  primary: string;
  primaryDark: string;
  primaryLight: string;

  // Secondary
  secondary: string;
  secondaryDark: string;
  secondaryLight: string;

  // Background
  background: string;
  backgroundSecondary: string;
  backgroundTertiary: string;

  // Surface (cards, modals)
  surface: string;
  surfaceElevated: string;

  // Text
  text: string;
  textSecondary: string;
  textTertiary: string;
  textInverse: string;

  // Status
  success: string;
  warning: string;
  error: string;
  info: string;

  // Game-specific
  scoreText: string;
  timerText: string;
  timerLow: string;
  timerCritical: string;
  comboText: string;

  // Overlay
  overlay: string;
  overlayDark: string;

  // Border
  border: string;
  borderLight: string;

  // Disabled
  disabled: string;
  disabledText: string;
}

export interface ThemeTypography {
  // Font families
  fontFamily: string;
  fontFamilyBold: string;
  fontFamilyMono: string;

  // Font sizes
  fontSize: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
    xxxl: number;
  };

  // Font weights
  fontWeight: {
    regular: '400' | '500' | '600' | '700' | '800' | '900';
    medium: '400' | '500' | '600' | '700' | '800' | '900';
    semibold: '400' | '500' | '600' | '700' | '800' | '900';
    bold: '400' | '500' | '600' | '700' | '800' | '900';
  };

  // Line heights
  lineHeight: {
    tight: number;
    normal: number;
    relaxed: number;
  };
}

export interface ThemeSpacing {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
}

export interface ThemeBorderRadius {
  none: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  full: number;
}

export interface ThemeShadows {
  sm: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
  md: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
  lg: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
}

export interface ThemeAnimations {
  // Durations
  duration: {
    instant: number;
    fast: number;
    normal: number;
    slow: number;
  };

  // Easing (for use with Reanimated)
  easing: {
    easeIn: string;
    easeOut: string;
    easeInOut: string;
    bounce: string;
  };
}

export interface GameTheme {
  name: string;
  dark: boolean;
  colors: ThemeColors;
  typography: ThemeTypography;
  spacing: ThemeSpacing;
  borderRadius: ThemeBorderRadius;
  shadows: ThemeShadows;
  animations: ThemeAnimations;
}

export type ThemeColorKey = keyof ThemeColors;
export type ThemeSpacingKey = keyof ThemeSpacing;
export type ThemeFontSizeKey = keyof ThemeTypography['fontSize'];
