/**
 * Timer Display Component
 *
 * Countdown/countup timer with visual states for low/critical time.
 */

import React, { useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, type ViewStyle, type TextStyle, type StyleProp } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withRepeat,
  cancelAnimation,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';

export type TimerFormat = 'mm:ss' | 'ss' | 'auto';

export interface TimerDisplayProps {
  /** Time remaining in seconds */
  timeRemaining: number;
  /** Display format */
  format?: TimerFormat;
  /** Threshold for low time warning (seconds) */
  lowTimeThreshold?: number;
  /** Threshold for critical time warning (seconds) */
  criticalTimeThreshold?: number;
  /** Callback when entering low time */
  onLowTime?: () => void;
  /** Callback when entering critical time */
  onCriticalTime?: () => void;
  /** Optional label */
  label?: string;
  /** Show icon (clock) */
  showIcon?: boolean;
  /** Custom container style */
  style?: StyleProp<ViewStyle>;
  /** Custom time text style */
  timeStyle?: StyleProp<TextStyle>;
  /** Custom style for low time state */
  lowTimeStyle?: StyleProp<TextStyle>;
  /** Custom style for critical time state */
  criticalTimeStyle?: StyleProp<TextStyle>;
  /** Test ID */
  testID?: string;
}

/**
 * Format time based on format type
 */
function formatTime(seconds: number, format: TimerFormat): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const paddedSecs = secs.toString().padStart(2, '0');

  switch (format) {
    case 'mm:ss':
      return `${mins}:${paddedSecs}`;
    case 'ss':
      return seconds.toString();
    case 'auto':
    default:
      if (seconds >= 60) {
        return `${mins}:${paddedSecs}`;
      }
      return seconds.toString();
  }
}

/**
 * Timer Display Component
 *
 * @example
 * ```tsx
 * // Basic countdown
 * <TimerDisplay timeRemaining={45} />
 *
 * // With thresholds and callbacks
 * <TimerDisplay
 *   timeRemaining={time}
 *   lowTimeThreshold={30}
 *   criticalTimeThreshold={10}
 *   onLowTime={() => playWarningSound()}
 *   onCriticalTime={() => playUrgentSound()}
 * />
 *
 * // With label
 * <TimerDisplay
 *   timeRemaining={90}
 *   label="TIME"
 *   format="mm:ss"
 * />
 * ```
 */
export function TimerDisplay({
  timeRemaining,
  format = 'auto',
  lowTimeThreshold = 30,
  criticalTimeThreshold = 10,
  onLowTime,
  onCriticalTime,
  label,
  showIcon = false,
  style,
  timeStyle,
  lowTimeStyle,
  criticalTimeStyle,
  testID,
}: TimerDisplayProps) {
  const { theme } = useTheme();
  const { colors, typography, spacing } = theme;

  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  // Determine time state
  const timeState = useMemo(() => {
    if (timeRemaining <= criticalTimeThreshold) return 'critical';
    if (timeRemaining <= lowTimeThreshold) return 'low';
    return 'normal';
  }, [timeRemaining, lowTimeThreshold, criticalTimeThreshold]);

  // Trigger callbacks on state changes
  useEffect(() => {
    if (timeRemaining === lowTimeThreshold && onLowTime) {
      onLowTime();
    }
    if (timeRemaining === criticalTimeThreshold && onCriticalTime) {
      onCriticalTime();
    }
  }, [timeRemaining, lowTimeThreshold, criticalTimeThreshold, onLowTime, onCriticalTime]);

  // Animate on critical time
  useEffect(() => {
    if (timeState === 'critical') {
      // Pulsing animation
      scale.value = withRepeat(
        withSequence(
          withTiming(1.1, { duration: 300 }),
          withTiming(1, { duration: 300 })
        ),
        -1,
        false
      );
      opacity.value = withRepeat(
        withSequence(
          withTiming(0.7, { duration: 300 }),
          withTiming(1, { duration: 300 })
        ),
        -1,
        false
      );
    } else {
      cancelAnimation(scale);
      cancelAnimation(opacity);
      scale.value = withTiming(1, { duration: 150 });
      opacity.value = withTiming(1, { duration: 150 });
    }

    return () => {
      cancelAnimation(scale);
      cancelAnimation(opacity);
    };
  }, [timeState, scale, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  // Get color based on state
  const getTimeColor = () => {
    switch (timeState) {
      case 'critical':
        return colors.timerCritical;
      case 'low':
        return colors.timerLow;
      default:
        return colors.timerText;
    }
  };

  const formattedTime = formatTime(timeRemaining, format);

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
          ]}
        >
          {label}
        </Text>
      )}
      <Animated.View style={[styles.timeContainer, animatedStyle]}>
        {showIcon && (
          <Text
            style={[
              styles.icon,
              {
                color: getTimeColor(),
                marginRight: spacing.xs,
              },
            ]}
          >
            ⏱
          </Text>
        )}
        <Text
          style={[
            styles.time,
            {
              color: getTimeColor(),
              fontSize: typography.fontSize.xxl,
              fontWeight: typography.fontWeight.bold,
            },
            timeStyle,
            timeState === 'low' && lowTimeStyle,
            timeState === 'critical' && criticalTimeStyle,
          ]}
        >
          {formattedTime}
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
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 20,
  },
  time: {
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});
