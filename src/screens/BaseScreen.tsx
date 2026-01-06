/**
 * Base Screen Component
 *
 * Foundation screen with SafeArea, theme, and common setup.
 */

import React from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  type ViewStyle,
  type StyleProp,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme';

export interface BaseScreenProps {
  /** Screen content */
  children: React.ReactNode;
  /** Use SafeAreaView */
  safeArea?: boolean;
  /** Safe area edges to apply */
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  /** Custom background color (overrides theme) */
  backgroundColor?: string;
  /** Show status bar */
  statusBar?: boolean;
  /** Status bar style */
  statusBarStyle?: 'light-content' | 'dark-content';
  /** Custom container style */
  style?: StyleProp<ViewStyle>;
  /** Test ID */
  testID?: string;
}

/**
 * Base Screen Component
 *
 * @example
 * ```tsx
 * <BaseScreen safeArea edges={['top', 'bottom']}>
 *   <YourContent />
 * </BaseScreen>
 * ```
 */
export function BaseScreen({
  children,
  safeArea = true,
  edges = ['top', 'bottom', 'left', 'right'],
  backgroundColor,
  statusBar = true,
  statusBarStyle,
  style,
  testID,
}: BaseScreenProps) {
  const { theme, isDark } = useTheme();
  const { colors } = theme;

  const bgColor = backgroundColor ?? colors.background;
  const barStyle = statusBarStyle ?? (isDark ? 'light-content' : 'dark-content');

  const content = (
    <View style={[styles.container, { backgroundColor: bgColor }, style]} testID={testID}>
      {statusBar && (
        <StatusBar
          barStyle={barStyle}
          backgroundColor="transparent"
          translucent
        />
      )}
      {children}
    </View>
  );

  if (safeArea) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: bgColor }]} edges={edges}>
        {content}
      </SafeAreaView>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
});
