/**
 * Theme System
 *
 * Provides theming capabilities for the game framework.
 *
 * @example
 * ```tsx
 * import { ThemeProvider, useTheme, defaultTheme, createTheme } from './theme';
 *
 * // Wrap your app
 * <ThemeProvider>
 *   <App />
 * </ThemeProvider>
 *
 * // Use in components
 * const { theme, isDark, toggleTheme } = useTheme();
 * ```
 */

// Types
export type {
  GameTheme,
  ThemeColors,
  ThemeTypography,
  ThemeSpacing,
  ThemeBorderRadius,
  ThemeShadows,
  ThemeAnimations,
  ThemeColorKey,
  ThemeSpacingKey,
  ThemeFontSizeKey,
} from './types';

// Provider and hooks
export {
  ThemeProvider,
  useTheme,
  useThemeColors,
  useThemeTypography,
  useThemeSpacing,
  withTheme,
  type ThemeProviderProps,
  type ThemeContextValue,
} from './ThemeProvider';

// Default themes
export {
  defaultTheme,
  darkTheme,
  createTheme,
} from './defaultTheme';
