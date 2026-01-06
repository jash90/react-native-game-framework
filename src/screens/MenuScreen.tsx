/**
 * Menu Screen Template
 *
 * Main menu screen with logo, menu items, and footer.
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  type ViewStyle,
  type StyleProp,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
} from 'react-native-reanimated';
import { useTheme } from '../theme';
import { BaseScreen } from './BaseScreen';
import { Button, type ButtonVariant } from '../components/ui/Button';
import { MenuButton } from '../components/ui/MenuButton';

export interface MenuItem {
  /** Unique key */
  key: string;
  /** Menu item title */
  title: string;
  /** Optional subtitle */
  subtitle?: string;
  /** Optional badge */
  badge?: string;
  /** Button variant */
  variant?: ButtonVariant;
  /** Press handler */
  onPress: () => void;
  /** Is item disabled */
  disabled?: boolean;
  /** Custom icon */
  icon?: React.ReactNode;
}

export interface MenuScreenProps {
  /** Game title */
  title: string;
  /** Optional subtitle */
  subtitle?: string;
  /** Menu items */
  menuItems: MenuItem[];
  /** Use large menu buttons (MenuButton) vs regular buttons */
  largeButtons?: boolean;
  /** Render custom logo/header */
  renderLogo?: () => React.ReactNode;
  /** Render footer content */
  renderFooter?: () => React.ReactNode;
  /** Animate menu items entrance */
  animated?: boolean;
  /** Custom container style */
  style?: StyleProp<ViewStyle>;
  /** Custom menu container style */
  menuStyle?: StyleProp<ViewStyle>;
  /** Test ID */
  testID?: string;
}

/**
 * Menu Screen Template
 *
 * @example
 * ```tsx
 * <MenuScreen
 *   title="My Game"
 *   subtitle="Tap to start!"
 *   menuItems={[
 *     { key: 'play', title: 'Play', variant: 'primary', onPress: handlePlay },
 *     { key: 'settings', title: 'Settings', onPress: handleSettings },
 *     { key: 'leaderboard', title: 'Leaderboard', badge: 'NEW', onPress: handleLeaderboard },
 *   ]}
 *   renderFooter={() => <Text>v1.0.0</Text>}
 * />
 * ```
 */
export function MenuScreen({
  title,
  subtitle,
  menuItems,
  largeButtons = true,
  renderLogo,
  renderFooter,
  animated = true,
  style,
  menuStyle,
  testID,
}: MenuScreenProps) {
  const { theme } = useTheme();
  const { colors, typography, spacing } = theme;

  return (
    <BaseScreen safeArea style={style} testID={testID}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo/Header Section */}
        <View style={[styles.headerSection, { marginBottom: spacing.xxl }]}>
          {renderLogo ? (
            renderLogo()
          ) : (
            <>
              <Text
                style={[
                  styles.title,
                  {
                    color: colors.text,
                    fontSize: typography.fontSize.xxxl,
                    fontWeight: typography.fontWeight.bold,
                    marginBottom: subtitle ? spacing.sm : 0,
                  },
                ]}
              >
                {title}
              </Text>
              {subtitle && (
                <Text
                  style={[
                    styles.subtitle,
                    {
                      color: colors.textSecondary,
                      fontSize: typography.fontSize.md,
                    },
                  ]}
                >
                  {subtitle}
                </Text>
              )}
            </>
          )}
        </View>

        {/* Menu Items */}
        <View style={[styles.menuContainer, { gap: spacing.md }, menuStyle]}>
          {menuItems.map((item, index) => (
            <AnimatedMenuItem
              key={item.key}
              item={item}
              index={index}
              animated={animated}
              largeButton={largeButtons}
            />
          ))}
        </View>

        {/* Footer */}
        {renderFooter && (
          <View style={[styles.footer, { marginTop: spacing.xxl }]}>
            {renderFooter()}
          </View>
        )}
      </ScrollView>
    </BaseScreen>
  );
}

interface AnimatedMenuItemProps {
  item: MenuItem;
  index: number;
  animated: boolean;
  largeButton: boolean;
}

function AnimatedMenuItem({ item, index, animated, largeButton }: AnimatedMenuItemProps) {
  const translateY = useSharedValue(animated ? 30 : 0);
  const opacity = useSharedValue(animated ? 0 : 1);

  React.useEffect(() => {
    if (animated) {
      translateY.value = withDelay(
        index * 100,
        withSpring(0, { damping: 15, stiffness: 200 })
      );
      opacity.value = withDelay(
        index * 100,
        withSpring(1, { damping: 20, stiffness: 200 })
      );
    }
  }, [animated, index, translateY, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  if (largeButton) {
    return (
      <Animated.View style={animatedStyle}>
        <MenuButton
          title={item.title}
          subtitle={item.subtitle}
          badge={item.badge}
          onPress={item.onPress}
          disabled={item.disabled}
          icon={item.icon}
          showChevron={false}
        />
      </Animated.View>
    );
  }

  return (
    <Animated.View style={animatedStyle}>
      <Button
        title={item.title}
        onPress={item.onPress}
        variant={item.variant ?? 'secondary'}
        size="lg"
        disabled={item.disabled}
        icon={item.icon}
        fullWidth
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  headerSection: {
    alignItems: 'center',
  },
  title: {
    textAlign: 'center',
    letterSpacing: 2,
  },
  subtitle: {
    textAlign: 'center',
  },
  menuContainer: {
    width: '100%',
    maxWidth: 320,
    alignSelf: 'center',
  },
  footer: {
    alignItems: 'center',
  },
});
