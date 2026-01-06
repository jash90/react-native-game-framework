/**
 * Game Screen Template
 *
 * Main game screen with built-in header, overlays, and game lifecycle management.
 * This is the key component for minimal setup game development.
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  type ViewStyle,
  type StyleProp,
} from 'react-native';
import { useTheme } from '../theme';
import { BaseScreen } from './BaseScreen';
import { ScoreDisplay } from '../components/ui/ScoreDisplay';
import { TimerDisplay } from '../components/ui/TimerDisplay';
import { PauseOverlay } from '../components/overlays/PauseOverlay';
import { GameOverOverlay, type GameStats } from '../components/overlays/GameOverOverlay';
import { ConfirmDialog } from '../components/overlays/ConfirmDialog';

export type GamePhase = 'ready' | 'playing' | 'paused' | 'gameOver';

export interface GameScreenProps {
  /** Render the game view (your game content) */
  renderGameView: (props: {
    phase: GamePhase;
    isPaused: boolean;
    isGameOver: boolean;
  }) => React.ReactNode;
  /** Current game phase */
  phase: GamePhase;
  /** Current score */
  score?: number;
  /** High score */
  highScore?: number;
  /** Time remaining (seconds, for countdown timer) */
  timeRemaining?: number;
  /** Time elapsed (seconds, for count-up timer) */
  timeElapsed?: number;
  /** Low time threshold for timer warning */
  lowTimeThreshold?: number;
  /** Critical time threshold for timer danger */
  criticalTimeThreshold?: number;
  /** Game statistics (shown in game over) */
  gameStats?: GameStats;
  /** Pause handler */
  onPause: () => void;
  /** Resume handler */
  onResume: () => void;
  /** Restart handler */
  onRestart: () => void;
  /** Quit/Main menu handler */
  onQuit: () => void;
  /** Settings handler (optional) */
  onSettings?: () => void;
  /** Share handler (optional) */
  onShare?: () => void;
  /** Game over reason (optional) */
  gameOverReason?: string;
  /** Show header */
  showHeader?: boolean;
  /** Show score in header */
  showScore?: boolean;
  /** Show timer in header */
  showTimer?: boolean;
  /** Show pause button in header */
  showPauseButton?: boolean;
  /** Custom header content */
  renderHeader?: () => React.ReactNode;
  /** Custom footer content */
  renderFooter?: () => React.ReactNode;
  /** Confirm before quit */
  confirmQuit?: boolean;
  /** Custom container style */
  style?: StyleProp<ViewStyle>;
  /** Custom game view container style */
  gameViewStyle?: StyleProp<ViewStyle>;
  /** Test ID */
  testID?: string;
}

/**
 * Game Screen Template
 *
 * @example
 * ```tsx
 * <GameScreen
 *   renderGameView={({ phase, isPaused }) => (
 *     <MyGameView paused={isPaused} />
 *   )}
 *   phase={gamePhase}
 *   score={score}
 *   highScore={highScore}
 *   timeRemaining={timeLeft}
 *   gameStats={stats}
 *   onPause={handlePause}
 *   onResume={handleResume}
 *   onRestart={handleRestart}
 *   onQuit={handleQuit}
 * />
 * ```
 */
export function GameScreen({
  renderGameView,
  phase,
  score = 0,
  highScore = 0,
  timeRemaining,
  timeElapsed,
  lowTimeThreshold = 30,
  criticalTimeThreshold = 10,
  gameStats,
  onPause,
  onResume,
  onRestart,
  onQuit,
  onSettings,
  onShare,
  gameOverReason,
  showHeader = true,
  showScore = true,
  showTimer = true,
  showPauseButton = true,
  renderHeader,
  renderFooter,
  confirmQuit = true,
  style,
  gameViewStyle,
  testID,
}: GameScreenProps) {
  const { theme } = useTheme();
  const { colors, typography, spacing } = theme;

  const [showQuitConfirm, setShowQuitConfirm] = useState(false);

  const isPaused = phase === 'paused';
  const isGameOver = phase === 'gameOver';
  const isNewHighScore = score > highScore;

  const handlePausePress = useCallback(() => {
    if (phase === 'playing') {
      onPause();
    }
  }, [phase, onPause]);

  const handleQuitPress = useCallback(() => {
    if (confirmQuit) {
      setShowQuitConfirm(true);
    } else {
      onQuit();
    }
  }, [confirmQuit, onQuit]);

  const handleConfirmQuit = useCallback(() => {
    setShowQuitConfirm(false);
    onQuit();
  }, [onQuit]);

  const handleCancelQuit = useCallback(() => {
    setShowQuitConfirm(false);
  }, []);

  const handlePlayAgain = useCallback(() => {
    onRestart();
  }, [onRestart]);

  // Determine timer value
  const timerValue = timeRemaining ?? timeElapsed ?? 0;
  const timerMode = timeRemaining !== undefined ? 'countdown' : 'countup';

  return (
    <BaseScreen safeArea style={style} testID={testID}>
      {/* Header */}
      {showHeader && (
        <View
          style={[
            styles.header,
            {
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm,
              backgroundColor: colors.surface,
            },
          ]}
        >
          {renderHeader ? (
            renderHeader()
          ) : (
            <>
              {/* Score */}
              {showScore && (
                <View style={styles.headerItem}>
                  <ScoreDisplay
                    score={score}
                    label="SCORE"
                    size="sm"
                  />
                </View>
              )}

              {/* Timer */}
              {showTimer && (timerValue > 0 || timerMode === 'countdown') && (
                <View style={styles.headerItem}>
                  <TimerDisplay
                    time={timerValue}
                    format="mm:ss"
                    lowTime={lowTimeThreshold}
                    criticalTime={criticalTimeThreshold}
                    size="md"
                  />
                </View>
              )}

              {/* Pause Button */}
              {showPauseButton && phase === 'playing' && (
                <TouchableOpacity
                  onPress={handlePausePress}
                  style={[
                    styles.pauseButton,
                    {
                      backgroundColor: colors.backgroundSecondary,
                      borderRadius: spacing.sm,
                      padding: spacing.sm,
                    },
                  ]}
                  accessibilityLabel="Pause game"
                  accessibilityRole="button"
                >
                  <Text
                    style={[
                      styles.pauseIcon,
                      { color: colors.text, fontSize: typography.fontSize.lg },
                    ]}
                  >
                    ⏸
                  </Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>
      )}

      {/* Game View */}
      <View style={[styles.gameView, gameViewStyle]}>
        {renderGameView({ phase, isPaused, isGameOver })}
      </View>

      {/* Footer */}
      {renderFooter && (
        <View
          style={[
            styles.footer,
            {
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm,
            },
          ]}
        >
          {renderFooter()}
        </View>
      )}

      {/* Pause Overlay */}
      <PauseOverlay
        visible={isPaused}
        onResume={onResume}
        onRestart={onRestart}
        onQuit={handleQuitPress}
        onSettings={onSettings}
        showSettings={!!onSettings}
      />

      {/* Game Over Overlay */}
      <GameOverOverlay
        visible={isGameOver}
        score={score}
        highScore={isNewHighScore ? score : highScore}
        isNewHighScore={isNewHighScore}
        reason={gameOverReason}
        stats={gameStats}
        onPlayAgain={handlePlayAgain}
        onMainMenu={handleQuitPress}
        onShare={onShare}
      />

      {/* Quit Confirmation Dialog */}
      <ConfirmDialog
        visible={showQuitConfirm}
        title="Quit Game"
        message="Are you sure you want to quit? Your progress will be lost."
        confirmText="Quit"
        cancelText="Cancel"
        onConfirm={handleConfirmQuit}
        onCancel={handleCancelQuit}
        destructive
      />
    </BaseScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerItem: {
    flex: 1,
    alignItems: 'center',
  },
  pauseButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 44,
    minHeight: 44,
  },
  pauseIcon: {
    fontWeight: '600',
  },
  gameView: {
    flex: 1,
  },
  footer: {
    // Footer styles
  },
});
