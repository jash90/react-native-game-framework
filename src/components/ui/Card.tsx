/**
 * Card Component
 *
 * Container component with elevation and styling.
 */

import React from 'react';
import { View, StyleSheet, type ViewStyle, type StyleProp } from 'react-native';
import { useTheme } from '../../theme';

export type CardVariant = 'elevated' | 'outlined' | 'filled';

export interface CardProps {
  /** Card content */
  children: React.ReactNode;
  /** Visual variant */
  variant?: CardVariant;
  /** Custom padding */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Custom container style */
  style?: StyleProp<ViewStyle>;
  /** Test ID */
  testID?: string;
}

/**
 * Card Component
 *
 * @example
 * ```tsx
 * // Elevated card
 * <Card>
 *   <Text>Content</Text>
 * </Card>
 *
 * // Outlined card
 * <Card variant="outlined" padding="lg">
 *   <ScoreDisplay score={1000} />
 * </Card>
 * ```
 */
export function Card({
  children,
  variant = 'elevated',
  padding = 'md',
  style,
  testID,
}: CardProps) {
  const { theme } = useTheme();
  const { colors, spacing, borderRadius, shadows } = theme;

  // Get padding value
  const getPadding = () => {
    switch (padding) {
      case 'none':
        return 0;
      case 'sm':
        return spacing.sm;
      case 'lg':
        return spacing.lg;
      case 'md':
      default:
        return spacing.md;
    }
  };

  // Get variant styles
  const getVariantStyles = (): ViewStyle => {
    switch (variant) {
      case 'outlined':
        return {
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
        };
      case 'filled':
        return {
          backgroundColor: colors.backgroundSecondary,
        };
      case 'elevated':
      default:
        return {
          backgroundColor: colors.surface,
          ...shadows.md,
        };
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          padding: getPadding(),
          borderRadius: borderRadius.lg,
        },
        getVariantStyles(),
        style,
      ]}
      testID={testID}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
});
