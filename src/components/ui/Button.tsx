/**
 * Button Component
 *
 * Versatile button with multiple variants, sizes, and states.
 * Supports haptics, sounds, and icons.
 */

import React, { useCallback } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  ActivityIndicator,
  StyleSheet,
  type ViewStyle,
  type TextStyle,
  type StyleProp,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  /** Button text */
  title: string;
  /** Press handler */
  onPress: () => void;
  /** Visual variant */
  variant?: ButtonVariant;
  /** Button size */
  size?: ButtonSize;
  /** Disabled state */
  disabled?: boolean;
  /** Loading state (shows spinner) */
  loading?: boolean;
  /** Icon element (left or right) */
  icon?: React.ReactNode;
  /** Icon position */
  iconPosition?: 'left' | 'right';
  /** Full width button */
  fullWidth?: boolean;
  /** Custom container style */
  style?: StyleProp<ViewStyle>;
  /** Custom text style */
  textStyle?: StyleProp<TextStyle>;
  /** Test ID for testing */
  testID?: string;
  /** Accessibility label */
  accessibilityLabel?: string;
}

/**
 * Button Component
 *
 * @example
 * ```tsx
 * // Primary button
 * <Button title="Play" onPress={handlePlay} />
 *
 * // Secondary with icon
 * <Button
 *   title="Settings"
 *   variant="secondary"
 *   icon={<SettingsIcon />}
 *   onPress={handleSettings}
 * />
 *
 * // Loading state
 * <Button title="Saving..." loading onPress={handleSave} />
 * ```
 */
export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  style,
  textStyle,
  testID,
  accessibilityLabel,
}: ButtonProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 400 });
    opacity.value = withTiming(0.9, { duration: 100 });
  }, [scale, opacity]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 15, stiffness: 400 });
    opacity.value = withTiming(1, { duration: 100 });
  }, [scale, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  // Get colors based on variant
  const getColors = () => {
    const colors = theme.colors;
    switch (variant) {
      case 'primary':
        return {
          background: colors.primary,
          text: colors.textInverse,
          border: colors.primary,
        };
      case 'secondary':
        return {
          background: 'transparent',
          text: colors.primary,
          border: colors.primary,
        };
      case 'ghost':
        return {
          background: 'transparent',
          text: colors.text,
          border: 'transparent',
        };
      case 'danger':
        return {
          background: colors.error,
          text: colors.textInverse,
          border: colors.error,
        };
      case 'success':
        return {
          background: colors.success,
          text: colors.textInverse,
          border: colors.success,
        };
      default:
        return {
          background: colors.primary,
          text: colors.textInverse,
          border: colors.primary,
        };
    }
  };

  // Get size styles
  const getSizeStyles = (): { container: ViewStyle; text: TextStyle } => {
    const { spacing, typography, borderRadius } = theme;
    switch (size) {
      case 'sm':
        return {
          container: {
            paddingVertical: spacing.xs,
            paddingHorizontal: spacing.md,
            borderRadius: borderRadius.md,
            minHeight: 36,
          },
          text: {
            fontSize: typography.fontSize.sm,
          },
        };
      case 'lg':
        return {
          container: {
            paddingVertical: spacing.md,
            paddingHorizontal: spacing.xl,
            borderRadius: borderRadius.lg,
            minHeight: 56,
          },
          text: {
            fontSize: typography.fontSize.lg,
          },
        };
      case 'md':
      default:
        return {
          container: {
            paddingVertical: spacing.sm,
            paddingHorizontal: spacing.lg,
            borderRadius: borderRadius.md,
            minHeight: 48,
          },
          text: {
            fontSize: typography.fontSize.md,
          },
        };
    }
  };

  const colors = getColors();
  const sizeStyles = getSizeStyles();
  const isDisabled = disabled || loading;

  return (
    <AnimatedTouchable
      style={[
        styles.container,
        sizeStyles.container,
        {
          backgroundColor: isDisabled ? theme.colors.disabled : colors.background,
          borderColor: isDisabled ? theme.colors.disabled : colors.border,
          borderWidth: variant === 'secondary' ? 2 : 0,
        },
        fullWidth && styles.fullWidth,
        animatedStyle,
        style,
      ]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      activeOpacity={1}
      testID={testID}
      accessibilityLabel={accessibilityLabel || title}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
    >
      {loading ? (
        <ActivityIndicator
          color={isDisabled ? theme.colors.disabledText : colors.text}
          size={size === 'sm' ? 'small' : 'small'}
        />
      ) : (
        <View style={styles.content}>
          {icon && iconPosition === 'left' && (
            <View style={styles.iconLeft}>{icon}</View>
          )}
          <Text
            style={[
              styles.text,
              sizeStyles.text,
              {
                color: isDisabled ? theme.colors.disabledText : colors.text,
                fontWeight: theme.typography.fontWeight.semibold,
              },
              textStyle,
            ]}
          >
            {title}
          </Text>
          {icon && iconPosition === 'right' && (
            <View style={styles.iconRight}>{icon}</View>
          )}
        </View>
      )}
    </AnimatedTouchable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    textAlign: 'center',
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});
