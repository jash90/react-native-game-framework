/**
 * Icon Button Component
 *
 * Circular button for icon-only actions.
 */

import React, { useCallback } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  type ViewStyle,
  type StyleProp,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export type IconButtonVariant = 'primary' | 'secondary' | 'ghost' | 'surface';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonProps {
  /** Icon element */
  icon: React.ReactNode;
  /** Press handler */
  onPress: () => void;
  /** Visual variant */
  variant?: IconButtonVariant;
  /** Button size */
  size?: IconButtonSize;
  /** Disabled state */
  disabled?: boolean;
  /** Custom container style */
  style?: StyleProp<ViewStyle>;
  /** Test ID */
  testID?: string;
  /** Accessibility label (required for icon-only buttons) */
  accessibilityLabel: string;
}

/**
 * Icon Button Component
 *
 * @example
 * ```tsx
 * <IconButton
 *   icon={<PauseIcon />}
 *   onPress={handlePause}
 *   accessibilityLabel="Pause game"
 * />
 *
 * <IconButton
 *   icon={<SettingsIcon />}
 *   variant="ghost"
 *   size="lg"
 *   onPress={handleSettings}
 *   accessibilityLabel="Open settings"
 * />
 * ```
 */
export function IconButton({
  icon,
  onPress,
  variant = 'surface',
  size = 'md',
  disabled = false,
  style,
  testID,
  accessibilityLabel,
}: IconButtonProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.9, { damping: 15, stiffness: 400 });
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 15, stiffness: 400 });
  }, [scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const { colors, borderRadius, shadows } = theme;

  // Get colors based on variant
  const getBackground = () => {
    if (disabled) return colors.disabled;
    switch (variant) {
      case 'primary':
        return colors.primary;
      case 'secondary':
        return colors.secondary;
      case 'ghost':
        return 'transparent';
      case 'surface':
      default:
        return colors.surface;
    }
  };

  // Get size
  const getSize = (): number => {
    switch (size) {
      case 'sm':
        return 36;
      case 'lg':
        return 56;
      case 'md':
      default:
        return 44;
    }
  };

  const buttonSize = getSize();

  return (
    <AnimatedTouchable
      style={[
        styles.container,
        {
          width: buttonSize,
          height: buttonSize,
          borderRadius: borderRadius.full,
          backgroundColor: getBackground(),
          ...(variant !== 'ghost' ? shadows.sm : {}),
        },
        animatedStyle,
        style,
      ]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      activeOpacity={1}
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
    >
      {icon}
    </AnimatedTouchable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
