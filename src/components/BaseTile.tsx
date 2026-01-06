/**
 * Framework BaseTile Component
 * Generic tile component for grid-based games with animations and accessibility
 */

import React, { memo, useCallback, useMemo } from 'react';
import { View, Pressable, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSequence,
  withTiming,
  WithTimingConfig,
} from 'react-native-reanimated';
import type { CellPosition, BaseTile as BaseTileType } from '../types/grid.types';

/**
 * Animation configuration for tile states
 */
export interface TileAnimationConfig {
  /** Duration of scale animation in ms */
  scaleDuration: number;
  /** Scale factor when selected */
  selectedScale: number;
  /** Duration of fade animation in ms */
  fadeDuration: number;
  /** Duration of match animation in ms */
  matchDuration: number;
}

/**
 * Default animation configuration
 */
export const DEFAULT_TILE_ANIMATION: TileAnimationConfig = {
  scaleDuration: 150,
  selectedScale: 1.05,
  fadeDuration: 200,
  matchDuration: 300,
};

/**
 * Style configuration for tile visual states
 */
export interface TileStyleConfig {
  /** Container padding */
  padding: number;
  /** Border radius */
  borderRadius: number;
  /** Base border width */
  borderWidth: number;
  /** Selected state border width */
  selectedBorderWidth: number;
}

/**
 * Default style configuration
 */
export const DEFAULT_TILE_STYLE: TileStyleConfig = {
  padding: 2,
  borderRadius: 8,
  borderWidth: 2,
  selectedBorderWidth: 3,
};

/**
 * Props for the BaseTile component
 */
export interface BaseTileProps<T extends BaseTileType = BaseTileType> {
  /** Tile data */
  tile: T;
  /** Tile size in pixels */
  size: number;
  /** Press handler */
  onPress: (position: CellPosition) => void;
  /** Render function for tile content */
  renderContent: (tile: T, isPressed: boolean) => React.ReactNode;
  /** Custom style for the tile container */
  containerStyle?: StyleProp<ViewStyle>;
  /** Custom style for the tile itself */
  tileStyle?: StyleProp<ViewStyle>;
  /** Custom style when selected */
  selectedStyle?: StyleProp<ViewStyle>;
  /** Custom style when matched/animating */
  matchedStyle?: StyleProp<ViewStyle>;
  /** Accessibility label generator */
  getAccessibilityLabel?: (tile: T) => string;
  /** Accessibility hint generator */
  getAccessibilityHint?: (tile: T) => string;
  /** Animation configuration */
  animationConfig?: Partial<TileAnimationConfig>;
  /** Style configuration */
  styleConfig?: Partial<TileStyleConfig>;
  /** Whether tile is disabled */
  disabled?: boolean;
  /** Additional data for identifying the tile */
  testID?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * BaseTile Component
 * A generic, animated tile component for grid-based games
 */
function BaseTileComponent<T extends BaseTileType = BaseTileType>({
  tile,
  size,
  onPress,
  renderContent,
  containerStyle,
  tileStyle,
  selectedStyle,
  matchedStyle,
  getAccessibilityLabel,
  getAccessibilityHint,
  animationConfig,
  styleConfig,
  disabled = false,
  testID,
}: BaseTileProps<T>) {
  const anim = useMemo(
    () => ({ ...DEFAULT_TILE_ANIMATION, ...animationConfig }),
    [animationConfig]
  );

  const styles = useMemo(
    () => ({ ...DEFAULT_TILE_STYLE, ...styleConfig }),
    [styleConfig]
  );

  const handlePress = useCallback(() => {
    if (!disabled) {
      onPress(tile.position);
    }
  }, [disabled, onPress, tile.position]);

  const timingConfig: WithTimingConfig = useMemo(
    () => ({ duration: anim.scaleDuration }),
    [anim.scaleDuration]
  );

  const animatedStyle = useAnimatedStyle(() => {
    const scale = tile.isSelected
      ? withTiming(anim.selectedScale, timingConfig)
      : withTiming(1, timingConfig);

    const opacity = tile.isAnimating
      ? withSequence(
          withTiming(0.5, { duration: anim.fadeDuration / 2 }),
          withTiming(0, { duration: anim.fadeDuration / 2 })
        )
      : 1;

    return {
      transform: [{ scale }],
      opacity,
    };
  }, [tile.isSelected, tile.isAnimating, anim]);

  const accessibilityLabel = useMemo(
    () =>
      getAccessibilityLabel?.(tile) ??
      `Tile at row ${tile.position.row + 1}, column ${tile.position.col + 1}`,
    [getAccessibilityLabel, tile]
  );

  const accessibilityHint = useMemo(
    () =>
      getAccessibilityHint?.(tile) ??
      (tile.isSelected ? 'Double tap to deselect' : 'Double tap to select'),
    [getAccessibilityHint, tile]
  );

  const containerStyles = useMemo(
    () => [
      baseStyles.container,
      { width: size, height: size, padding: styles.padding },
      containerStyle,
    ],
    [size, styles.padding, containerStyle]
  );

  const innerStyles = useMemo(
    () => [
      baseStyles.tile,
      {
        borderRadius: styles.borderRadius,
        borderWidth: tile.isSelected ? styles.selectedBorderWidth : styles.borderWidth,
      },
      tileStyle,
      tile.isSelected && selectedStyle,
      tile.isAnimating && matchedStyle,
    ],
    [
      styles.borderRadius,
      styles.borderWidth,
      styles.selectedBorderWidth,
      tileStyle,
      selectedStyle,
      matchedStyle,
      tile.isSelected,
      tile.isAnimating,
    ]
  );

  return (
    <AnimatedPressable
      onPress={handlePress}
      style={[containerStyles, animatedStyle]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: tile.isSelected, disabled }}
      accessibilityHint={accessibilityHint}
      disabled={disabled}
      testID={testID}
    >
      {({ pressed }) => (
        <View style={innerStyles}>{renderContent(tile, pressed)}</View>
      )}
    </AnimatedPressable>
  );
}

/**
 * Memoized BaseTile component
 * Use generic wrapper for proper type inference
 */
export const BaseTile = memo(BaseTileComponent) as typeof BaseTileComponent;

/**
 * Create a typed BaseTile component for a specific tile type
 */
export function createTypedBaseTile<T extends BaseTileType>() {
  return memo(BaseTileComponent<T>) as React.MemoExoticComponent<
    typeof BaseTileComponent<T>
  >;
}

const baseStyles = StyleSheet.create({
  container: {
    // Size is set dynamically
  },
  tile: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
