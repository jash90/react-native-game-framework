/**
 * Menu Button Component
 *
 * Large, prominent button designed for menu screens.
 * Supports subtitle, icon, badge, and chevron.
 */

import React, { useCallback } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  type ViewStyle,
  type TextStyle,
  type StyleProp,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export interface MenuButtonProps {
  /** Button title */
  title: string;
  /** Press handler */
  onPress: () => void;
  /** Optional subtitle */
  subtitle?: string;
  /** Icon element (left side) */
  icon?: React.ReactNode;
  /** Badge text or number (right side) */
  badge?: string | number;
  /** Show chevron arrow */
  chevron?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Custom container style */
  style?: StyleProp<ViewStyle>;
  /** Custom title style */
  titleStyle?: StyleProp<TextStyle>;
  /** Custom subtitle style */
  subtitleStyle?: StyleProp<TextStyle>;
  /** Test ID */
  testID?: string;
}

/**
 * Menu Button Component
 *
 * @example
 * ```tsx
 * // Basic
 * <MenuButton title="Play Game" onPress={handlePlay} />
 *
 * // With subtitle and icon
 * <MenuButton
 *   title="Settings"
 *   subtitle="Sound, haptics, theme"
 *   icon={<SettingsIcon />}
 *   chevron
 *   onPress={handleSettings}
 * />
 *
 * // With badge
 * <MenuButton
 *   title="Achievements"
 *   badge={5}
 *   onPress={handleAchievements}
 * />
 * ```
 */
export function MenuButton({
  title,
  onPress,
  subtitle,
  icon,
  badge,
  chevron = false,
  disabled = false,
  style,
  titleStyle,
  subtitleStyle,
  testID,
}: MenuButtonProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 400 });
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 15, stiffness: 400 });
  }, [scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const { colors, spacing, typography, borderRadius, shadows } = theme;

  return (
    <AnimatedTouchable
      style={[
        styles.container,
        {
          backgroundColor: disabled ? colors.disabled : colors.surface,
          borderRadius: borderRadius.lg,
          paddingVertical: spacing.md,
          paddingHorizontal: spacing.lg,
          ...shadows.md,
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
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={subtitle}
      accessibilityState={{ disabled }}
    >
      {/* Icon */}
      {icon && (
        <View
          style={[
            styles.iconContainer,
            {
              marginRight: spacing.md,
              backgroundColor: colors.backgroundSecondary,
              borderRadius: borderRadius.md,
              padding: spacing.sm,
            },
          ]}
        >
          {icon}
        </View>
      )}

      {/* Content */}
      <View style={styles.content}>
        <Text
          style={[
            styles.title,
            {
              color: disabled ? colors.disabledText : colors.text,
              fontSize: typography.fontSize.lg,
              fontWeight: typography.fontWeight.semibold,
            },
            titleStyle,
          ]}
          numberOfLines={1}
        >
          {title}
        </Text>
        {subtitle && (
          <Text
            style={[
              styles.subtitle,
              {
                color: colors.textSecondary,
                fontSize: typography.fontSize.sm,
                marginTop: spacing.xs / 2,
              },
              subtitleStyle,
            ]}
            numberOfLines={1}
          >
            {subtitle}
          </Text>
        )}
      </View>

      {/* Badge */}
      {badge !== undefined && (
        <View
          style={[
            styles.badge,
            {
              backgroundColor: colors.primary,
              borderRadius: borderRadius.full,
              paddingHorizontal: spacing.sm,
              paddingVertical: spacing.xs / 2,
              marginLeft: spacing.sm,
            },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              {
                color: colors.textInverse,
                fontSize: typography.fontSize.xs,
                fontWeight: typography.fontWeight.bold,
              },
            ]}
          >
            {badge}
          </Text>
        </View>
      )}

      {/* Chevron */}
      {chevron && (
        <View style={[styles.chevron, { marginLeft: spacing.sm }]}>
          <Text
            style={{
              color: colors.textTertiary,
              fontSize: typography.fontSize.lg,
            }}
          >
            ›
          </Text>
        </View>
      )}
    </AnimatedTouchable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {},
  subtitle: {},
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 24,
  },
  badgeText: {},
  chevron: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
