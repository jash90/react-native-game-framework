/**
 * Score Display Component
 *
 * Animated score counter with formatting options.
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, type ViewStyle, type TextStyle, type StyleProp } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  useDerivedValue,
  runOnJS,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';

export type ScoreFormat = 'full' | 'compact' | 'abbreviated';

export interface ScoreDisplayProps {
  /** Current score value */
  score: number;
  /** Optional label above score */
  label?: string;
  /** Animate score changes */
  animated?: boolean;
  /** Score format */
  format?: ScoreFormat;
  /** Highlight color for score increase */
  highlightOnChange?: boolean;
  /** Custom container style */
  style?: StyleProp<ViewStyle>;
  /** Custom score text style */
  scoreStyle?: StyleProp<TextStyle>;
  /** Custom label style */
  labelStyle?: StyleProp<TextStyle>;
  /** Test ID */
  testID?: string;
}

/**
 * Format score based on format type
 */
function formatScore(score: number, format: ScoreFormat): string {
  switch (format) {
    case 'compact':
      return score.toLocaleString();
    case 'abbreviated':
      if (score >= 1_000_000) {
        return `${(score / 1_000_000).toFixed(1)}M`;
      }
      if (score >= 1_000) {
        return `${(score / 1_000).toFixed(1)}K`;
      }
      return score.toString();
    case 'full':
    default:
      return score.toString();
  }
}

/**
 * Score Display Component
 *
 * @example
 * ```tsx
 * // Basic
 * <ScoreDisplay score={1250} />
 *
 * // With label and animation
 * <ScoreDisplay
 *   score={score}
 *   label="SCORE"
 *   animated
 *   highlightOnChange
 * />
 *
 * // Abbreviated format
 * <ScoreDisplay score={1500000} format="abbreviated" />
 * // Displays: 1.5M
 * ```
 */
export function ScoreDisplay({
  score,
  label,
  animated = true,
  format = 'compact',
  highlightOnChange = false,
  style,
  scoreStyle,
  labelStyle,
  testID,
}: ScoreDisplayProps) {
  const { theme } = useTheme();
  const { colors, typography, spacing } = theme;

  const scale = useSharedValue(1);
  const displayScore = useSharedValue(score);
  const highlightOpacity = useSharedValue(0);

  // Animate score changes
  useEffect(() => {
    if (animated && score !== displayScore.value) {
      // Bounce animation
      scale.value = withSequence(
        withSpring(1.15, { damping: 8, stiffness: 400 }),
        withSpring(1, { damping: 12, stiffness: 300 })
      );

      // Highlight flash
      if (highlightOnChange && score > displayScore.value) {
        highlightOpacity.value = withSequence(
          withTiming(1, { duration: 100 }),
          withTiming(0, { duration: 300 })
        );
      }

      // Animate to new score
      displayScore.value = withTiming(score, { duration: 300 });
    } else {
      displayScore.value = score;
    }
  }, [score, animated, highlightOnChange, displayScore, scale, highlightOpacity]);

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const animatedHighlightStyle = useAnimatedStyle(() => ({
    opacity: highlightOpacity.value,
  }));

  const formattedScore = formatScore(score, format);

  return (
    <View style={[styles.container, style]} testID={testID}>
      {label && (
        <Text
          style={[
            styles.label,
            {
              color: colors.textSecondary,
              fontSize: typography.fontSize.xs,
              fontWeight: typography.fontWeight.medium,
              marginBottom: spacing.xs / 2,
              letterSpacing: 1,
            },
            labelStyle,
          ]}
        >
          {label}
        </Text>
      )}
      <Animated.View style={[styles.scoreContainer, animatedContainerStyle]}>
        {/* Highlight overlay */}
        {highlightOnChange && (
          <Animated.View
            style={[
              styles.highlight,
              {
                backgroundColor: colors.success,
                borderRadius: theme.borderRadius.md,
              },
              animatedHighlightStyle,
            ]}
          />
        )}
        <Text
          style={[
            styles.score,
            {
              color: colors.scoreText,
              fontSize: typography.fontSize.xxl,
              fontWeight: typography.fontWeight.bold,
            },
            scoreStyle,
          ]}
        >
          {formattedScore}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  label: {
    textTransform: 'uppercase',
  },
  scoreContainer: {
    position: 'relative',
  },
  highlight: {
    position: 'absolute',
    top: -4,
    left: -8,
    right: -8,
    bottom: -4,
  },
  score: {
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});
