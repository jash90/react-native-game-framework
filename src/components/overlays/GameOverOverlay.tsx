/**
 * Game Over Overlay Component
 *
 * Pre-built game over screen with score display and actions.
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, type ViewStyle, type StyleProp } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';
import { Modal } from './Modal';
import { Button } from '../ui/Button';
import { ScoreDisplay } from '../ui/ScoreDisplay';

export interface GameStats {
  /** Total moves/actions */
  moves?: number;
  /** Time played */
  timePlayed?: number;
  /** Accuracy percentage */
  accuracy?: number;
  /** Combo achieved */
  maxCombo?: number;
  /** Custom stats */
  custom?: Record<string, string | number>;
}

export interface GameOverOverlayProps {
  /** Visibility state */
  visible: boolean;
  /** Final score */
  score: number;
  /** High score */
  highScore: number;
  /** Is this a new high score? */
  isNewHighScore: boolean;
  /** Game over reason */
  reason?: string;
  /** Game statistics */
  stats?: GameStats;
  /** Play again handler */
  onPlayAgain: () => void;
  /** Main menu handler */
  onMainMenu: () => void;
  /** Share handler (optional) */
  onShare?: () => void;
  /** Custom content */
  children?: React.ReactNode;
  /** Custom container style */
  style?: StyleProp<ViewStyle>;
  /** Test ID */
  testID?: string;
}

/**
 * Game Over Overlay Component
 *
 * @example
 * ```tsx
 * <GameOverOverlay
 *   visible={isGameOver}
 *   score={finalScore}
 *   highScore={highScore}
 *   isNewHighScore={finalScore > highScore}
 *   reason="Time's up!"
 *   stats={{
 *     moves: 42,
 *     timePlayed: 120,
 *     maxCombo: 5,
 *   }}
 *   onPlayAgain={handleRestart}
 *   onMainMenu={handleQuit}
 *   onShare={handleShare}
 * />
 * ```
 */
export function GameOverOverlay({
  visible,
  score,
  highScore,
  isNewHighScore,
  reason,
  stats,
  onPlayAgain,
  onMainMenu,
  onShare,
  children,
  style,
  testID,
}: GameOverOverlayProps) {
  const { theme } = useTheme();
  const { colors, typography, spacing, borderRadius } = theme;

  // Animation values
  const titleScale = useSharedValue(0);
  const scoreOpacity = useSharedValue(0);
  const buttonsOpacity = useSharedValue(0);
  const newHighScoreScale = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      // Staggered entrance animation
      titleScale.value = withSpring(1, { damping: 12, stiffness: 200 });
      scoreOpacity.value = withDelay(200, withTiming(1, { duration: 300 }));
      buttonsOpacity.value = withDelay(400, withTiming(1, { duration: 300 }));

      if (isNewHighScore) {
        newHighScoreScale.value = withDelay(
          600,
          withSequence(
            withSpring(1.2, { damping: 8, stiffness: 300 }),
            withSpring(1, { damping: 12, stiffness: 200 })
          )
        );
      }
    } else {
      titleScale.value = 0;
      scoreOpacity.value = 0;
      buttonsOpacity.value = 0;
      newHighScoreScale.value = 0;
    }
  }, [visible, isNewHighScore, titleScale, scoreOpacity, buttonsOpacity, newHighScoreScale]);

  const titleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: titleScale.value }],
  }));

  const scoreStyle = useAnimatedStyle(() => ({
    opacity: scoreOpacity.value,
  }));

  const buttonsStyle = useAnimatedStyle(() => ({
    opacity: buttonsOpacity.value,
  }));

  const newHighScoreStyle = useAnimatedStyle(() => ({
    transform: [{ scale: newHighScoreScale.value }],
    opacity: newHighScoreScale.value,
  }));

  // Format time
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Modal
      visible={visible}
      position="center"
      animation="fade"
      backdrop
      backdropOpacity={0.7}
      closeOnBackdrop={false}
      testID={testID}
      contentStyle={[styles.content, style]}
    >
      <View style={styles.container}>
        {/* Title */}
        <Animated.View style={titleStyle}>
          <Text
            style={[
              styles.title,
              {
                color: colors.text,
                fontSize: typography.fontSize.xxxl,
                fontWeight: typography.fontWeight.bold,
              },
            ]}
          >
            GAME OVER
          </Text>
          {reason && (
            <Text
              style={[
                styles.reason,
                {
                  color: colors.textSecondary,
                  fontSize: typography.fontSize.md,
                  marginTop: spacing.xs,
                },
              ]}
            >
              {reason}
            </Text>
          )}
        </Animated.View>

        {/* Score */}
        <Animated.View style={[styles.scoreSection, { marginTop: spacing.xl }, scoreStyle]}>
          <ScoreDisplay
            score={score}
            label="FINAL SCORE"
            animated={false}
            format="compact"
          />

          {/* New High Score Badge */}
          {isNewHighScore && (
            <Animated.View
              style={[
                styles.newHighScoreBadge,
                {
                  backgroundColor: colors.success,
                  borderRadius: borderRadius.full,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.xs,
                  marginTop: spacing.sm,
                },
                newHighScoreStyle,
              ]}
            >
              <Text
                style={[
                  styles.newHighScoreText,
                  {
                    color: colors.textInverse,
                    fontSize: typography.fontSize.sm,
                    fontWeight: typography.fontWeight.bold,
                  },
                ]}
              >
                🎉 NEW HIGH SCORE!
              </Text>
            </Animated.View>
          )}

          {/* High Score (if not new) */}
          {!isNewHighScore && (
            <Text
              style={[
                styles.highScore,
                {
                  color: colors.textSecondary,
                  fontSize: typography.fontSize.sm,
                  marginTop: spacing.sm,
                },
              ]}
            >
              High Score: {highScore.toLocaleString()}
            </Text>
          )}
        </Animated.View>

        {/* Stats */}
        {stats && (
          <Animated.View
            style={[
              styles.statsContainer,
              {
                backgroundColor: colors.backgroundSecondary,
                borderRadius: borderRadius.lg,
                padding: spacing.md,
                marginTop: spacing.lg,
              },
              scoreStyle,
            ]}
          >
            {stats.moves !== undefined && (
              <View style={styles.statRow}>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Moves</Text>
                <Text style={[styles.statValue, { color: colors.text }]}>{stats.moves}</Text>
              </View>
            )}
            {stats.timePlayed !== undefined && (
              <View style={styles.statRow}>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Time</Text>
                <Text style={[styles.statValue, { color: colors.text }]}>{formatTime(stats.timePlayed)}</Text>
              </View>
            )}
            {stats.maxCombo !== undefined && (
              <View style={styles.statRow}>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Max Combo</Text>
                <Text style={[styles.statValue, { color: colors.comboText }]}>x{stats.maxCombo}</Text>
              </View>
            )}
            {stats.accuracy !== undefined && (
              <View style={styles.statRow}>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Accuracy</Text>
                <Text style={[styles.statValue, { color: colors.text }]}>{stats.accuracy}%</Text>
              </View>
            )}
          </Animated.View>
        )}

        {/* Custom content */}
        {children}

        {/* Buttons */}
        <Animated.View style={[styles.buttons, { marginTop: spacing.xl, gap: spacing.md }, buttonsStyle]}>
          <Button
            title="Play Again"
            onPress={onPlayAgain}
            variant="primary"
            size="lg"
            fullWidth
          />

          {onShare && (
            <Button
              title="Share"
              onPress={onShare}
              variant="secondary"
              size="md"
              fullWidth
            />
          )}

          <Button
            title="Main Menu"
            onPress={onMainMenu}
            variant="ghost"
            size="md"
            fullWidth
          />
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  content: {
    minWidth: 300,
    maxWidth: 350,
  },
  container: {
    alignItems: 'center',
  },
  title: {
    textAlign: 'center',
    letterSpacing: 2,
  },
  reason: {
    textAlign: 'center',
  },
  scoreSection: {
    alignItems: 'center',
  },
  newHighScoreBadge: {
    alignItems: 'center',
  },
  newHighScoreText: {
    textAlign: 'center',
  },
  highScore: {
    textAlign: 'center',
  },
  statsContainer: {
    width: '100%',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  statLabel: {
    fontSize: 14,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  buttons: {
    width: '100%',
  },
});
