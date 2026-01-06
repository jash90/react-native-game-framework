/**
 * Modal Component
 *
 * Base modal with animation and backdrop support.
 */

import React, { useEffect } from 'react';
import {
  View,
  TouchableWithoutFeedback,
  StyleSheet,
  Dimensions,
  type ViewStyle,
  type StyleProp,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';

export type ModalPosition = 'center' | 'bottom' | 'top';
export type ModalAnimation = 'fade' | 'slide' | 'scale' | 'none';

export interface ModalProps {
  /** Visibility state */
  visible: boolean;
  /** Close handler */
  onClose?: () => void;
  /** Modal content */
  children: React.ReactNode;
  /** Position on screen */
  position?: ModalPosition;
  /** Animation type */
  animation?: ModalAnimation;
  /** Show backdrop */
  backdrop?: boolean;
  /** Backdrop opacity */
  backdropOpacity?: number;
  /** Close when backdrop is pressed */
  closeOnBackdrop?: boolean;
  /** Custom container style */
  style?: StyleProp<ViewStyle>;
  /** Custom content style */
  contentStyle?: StyleProp<ViewStyle>;
  /** Test ID */
  testID?: string;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

/**
 * Modal Component
 *
 * @example
 * ```tsx
 * // Basic modal
 * <Modal visible={isOpen} onClose={() => setIsOpen(false)}>
 *   <Text>Modal Content</Text>
 * </Modal>
 *
 * // Bottom sheet style
 * <Modal
 *   visible={isOpen}
 *   position="bottom"
 *   animation="slide"
 *   onClose={handleClose}
 * >
 *   <SettingsContent />
 * </Modal>
 * ```
 */
export function Modal({
  visible,
  onClose,
  children,
  position = 'center',
  animation = 'fade',
  backdrop = true,
  backdropOpacity = 0.5,
  closeOnBackdrop = true,
  style,
  contentStyle,
  testID,
}: ModalProps) {
  const { theme } = useTheme();
  const { colors, borderRadius, spacing, shadows } = theme;

  const opacity = useSharedValue(0);
  const translateY = useSharedValue(position === 'bottom' ? SCREEN_HEIGHT : position === 'top' ? -SCREEN_HEIGHT : 0);
  const scale = useSharedValue(animation === 'scale' ? 0.8 : 1);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 200 });
      if (animation === 'slide') {
        translateY.value = withSpring(0, { damping: 20, stiffness: 200 });
      } else if (animation === 'scale') {
        scale.value = withSpring(1, { damping: 15, stiffness: 300 });
      }
    } else {
      opacity.value = withTiming(0, { duration: 150 });
      if (animation === 'slide') {
        translateY.value = withTiming(
          position === 'bottom' ? SCREEN_HEIGHT : position === 'top' ? -SCREEN_HEIGHT : 0,
          { duration: 150 }
        );
      } else if (animation === 'scale') {
        scale.value = withTiming(0.8, { duration: 150 });
      }
    }
  }, [visible, animation, position, opacity, translateY, scale]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value * backdropOpacity,
  }));

  const contentAnimatedStyle = useAnimatedStyle(() => {
    const baseStyle: ViewStyle = {
      opacity: animation === 'fade' || animation === 'scale' ? opacity.value : 1,
    };

    if (animation === 'slide') {
      baseStyle.transform = [{ translateY: translateY.value }];
    } else if (animation === 'scale') {
      baseStyle.transform = [{ scale: scale.value }];
    }

    return baseStyle;
  });

  const handleBackdropPress = () => {
    if (closeOnBackdrop && onClose) {
      onClose();
    }
  };

  if (!visible && opacity.value === 0) {
    return null;
  }

  // Get position styles
  const getPositionStyles = (): ViewStyle => {
    switch (position) {
      case 'bottom':
        return {
          justifyContent: 'flex-end',
        };
      case 'top':
        return {
          justifyContent: 'flex-start',
          paddingTop: spacing.xxl,
        };
      case 'center':
      default:
        return {
          justifyContent: 'center',
        };
    }
  };

  // Get content border radius based on position
  const getContentBorderRadius = () => {
    switch (position) {
      case 'bottom':
        return {
          borderTopLeftRadius: borderRadius.xl,
          borderTopRightRadius: borderRadius.xl,
          borderBottomLeftRadius: 0,
          borderBottomRightRadius: 0,
        };
      case 'top':
        return {
          borderTopLeftRadius: 0,
          borderTopRightRadius: 0,
          borderBottomLeftRadius: borderRadius.xl,
          borderBottomRightRadius: borderRadius.xl,
        };
      default:
        return {
          borderRadius: borderRadius.xl,
        };
    }
  };

  return (
    <View
      style={[styles.container, getPositionStyles(), style]}
      pointerEvents={visible ? 'auto' : 'none'}
      testID={testID}
    >
      {/* Backdrop */}
      {backdrop && (
        <TouchableWithoutFeedback onPress={handleBackdropPress}>
          <Animated.View
            style={[
              styles.backdrop,
              { backgroundColor: colors.overlay },
              backdropStyle,
            ]}
          />
        </TouchableWithoutFeedback>
      )}

      {/* Content */}
      <Animated.View
        style={[
          styles.content,
          {
            backgroundColor: colors.surface,
            padding: spacing.lg,
            margin: position === 'center' ? spacing.lg : 0,
            ...getContentBorderRadius(),
            ...shadows.lg,
          },
          contentAnimatedStyle,
          contentStyle,
        ]}
      >
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    zIndex: 1000,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    maxWidth: '90%',
    maxHeight: '80%',
  },
});
