/**
 * Theme Provider
 *
 * Provides theme context to all components in the tree.
 * Supports dynamic theme switching and custom themes.
 */

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';
import { defaultTheme, darkTheme } from './defaultTheme';
import type { GameTheme } from './types';

/**
 * Theme context value
 */
export interface ThemeContextValue {
  /** Current theme */
  theme: GameTheme;
  /** Whether dark mode is active */
  isDark: boolean;
  /** Toggle between light and dark themes */
  toggleTheme: () => void;
  /** Set a specific theme */
  setTheme: (theme: GameTheme) => void;
  /** Set dark mode preference */
  setDarkMode: (dark: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Theme Provider Props
 */
export interface ThemeProviderProps {
  children: ReactNode;
  /** Initial theme (defaults to defaultTheme) */
  theme?: GameTheme;
  /** Dark theme variant (defaults to darkTheme) */
  darkTheme?: GameTheme;
  /** Follow system color scheme */
  followSystem?: boolean;
  /** Initial dark mode state (if not following system) */
  initialDarkMode?: boolean;
}

/**
 * Theme Provider Component
 *
 * @example
 * ```tsx
 * // Basic usage
 * <ThemeProvider>
 *   <App />
 * </ThemeProvider>
 *
 * // With custom theme
 * <ThemeProvider theme={myCustomTheme}>
 *   <App />
 * </ThemeProvider>
 *
 * // Follow system dark mode
 * <ThemeProvider followSystem>
 *   <App />
 * </ThemeProvider>
 * ```
 */
export function ThemeProvider({
  children,
  theme: lightTheme = defaultTheme,
  darkTheme: darkThemeOverride = darkTheme,
  followSystem = false,
  initialDarkMode = false,
}: ThemeProviderProps) {
  const systemColorScheme = useColorScheme();
  const [manualDarkMode, setManualDarkMode] = useState(initialDarkMode);

  // Determine if dark mode is active
  const isDark = followSystem
    ? systemColorScheme === 'dark'
    : manualDarkMode;

  // Select active theme
  const theme = isDark ? darkThemeOverride : lightTheme;

  const toggleTheme = useCallback(() => {
    setManualDarkMode((prev) => !prev);
  }, []);

  const setTheme = useCallback((_theme: GameTheme) => {
    // This could be extended to support completely custom themes
    // For now, it just logs a warning
    console.warn('setTheme: Use ThemeProvider props for custom themes');
  }, []);

  const setDarkMode = useCallback((dark: boolean) => {
    setManualDarkMode(dark);
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      isDark,
      toggleTheme,
      setTheme,
      setDarkMode,
    }),
    [theme, isDark, toggleTheme, setTheme, setDarkMode]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

/**
 * Hook to access theme context
 *
 * @throws Error if used outside ThemeProvider
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { theme, isDark, toggleTheme } = useTheme();
 *
 *   return (
 *     <View style={{ backgroundColor: theme.colors.background }}>
 *       <Text style={{ color: theme.colors.text }}>Hello</Text>
 *       <Button onPress={toggleTheme} title={isDark ? 'Light' : 'Dark'} />
 *     </View>
 *   );
 * }
 * ```
 */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }

  return context;
}

/**
 * Hook to access just the theme object (for components that only need theme values)
 */
export function useThemeColors() {
  const { theme } = useTheme();
  return theme.colors;
}

/**
 * Hook to access typography values
 */
export function useThemeTypography() {
  const { theme } = useTheme();
  return theme.typography;
}

/**
 * Hook to access spacing values
 */
export function useThemeSpacing() {
  const { theme } = useTheme();
  return theme.spacing;
}

/**
 * Higher-order component to inject theme as prop
 */
export function withTheme<P extends { theme: GameTheme }>(
  Component: React.ComponentType<P>
): React.FC<Omit<P, 'theme'>> {
  return function ThemedComponent(props: Omit<P, 'theme'>) {
    const { theme } = useTheme();
    return <Component {...(props as P)} theme={theme} />;
  };
}
