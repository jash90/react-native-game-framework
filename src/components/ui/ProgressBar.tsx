/**
 * Progress Bar Component
 *
 * Animated progress bar with color variants.
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, type ViewStyle, type StyleProp } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';

export type ProgressVariant = 'primary' | 'success' | 'warning' | 'error';

export interface ProgressBarProps {
  /** Progress value (0-1) */
  progress: number;
  /** Visual variant */
  variant?: ProgressVariant;
  /** Show percentage label */
  showLabel?: boolean;
  /** Custom label format */
  formatLabel?: (progress: number) => string;
  /** Bar height */
  height?: number;
  /** Animate progress changes */
  animated?: boolean;
  /** Custom container style */
  style?: StyleProp<ViewStyle>;
  /** Test ID */
  testID?: string;
}

/**
 * Progress Bar Component
 *
 * @example
 * ```tsx
 * // Basic
 * <ProgressBar progress={0.75} />
 *
 * // With label
 * <ProgressBar progress={0.5} showLabel />
 *
 * // Custom variant and height
 * <ProgressBar
 *   progress={health / maxHealth}
 *   variant="error"
 *   height={8}
 * />
 * ```
 */
export function ProgressBar({
  progress,
  variant = 'primary',
  showLabel = false,
  formatLabel,
  height = 6,
  animated = true,
  style,
  testID,
}: ProgressBarProps) {
  const { theme } = useTheme();
  const { colors, borderRadius, spacing, typography } = theme;

  const animatedProgress = useSharedValue(0);

  useEffect(() => {
    const clampedProgress = Math.min(1, Math.max(0, progress));
    animatedProgress.value = animated
      ? withTiming(clampedProgress, { duration: 300 })
      : clampedProgress;
  }, [progress, animated, animatedProgress]);

  const animatedBarStyle = useAnimatedStyle(() => ({
    width: `${animatedProgress.value * 100}%`,
  }));

  // Get color based on variant
  const getColor = () => {
    switch (variant) {
      case 'success':
        return colors.success;
      case 'warning':
        return colors.warning;
      case 'error':
        return colors.error;
      case 'primary':
      default:
        return colors.primary;
    }
  };

  const label = formatLabel
    ? formatLabel(progress)
    : `${Math.round(progress * 100)}%`;

  return (
    <View style={[styles.container, style]} testID={testID}>
      {showLabel && (
        <Text
          style={[
            styles.label,
            {
              color: colors.textSecondary,
              fontSize: typography.fontSize.sm,
              marginBottom: spacing.xs,
            },
          ]}
        >
          {label}
        </Text>
      )}
      <View
        style={[
          styles.track,
          {
            height,
            backgroundColor: colors.backgroundTertiary,
            borderRadius: borderRadius.full,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.bar,
            {
              height,
              backgroundColor: getColor(),
              borderRadius: borderRadius.full,
            },
            animatedBarStyle,
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  label: {
    textAlign: 'right',
  },
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  bar: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
});
