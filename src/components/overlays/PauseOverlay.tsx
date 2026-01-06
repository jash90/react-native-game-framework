/**
 * Pause Overlay Component
 *
 * Pre-built pause menu overlay with common actions.
 */

import React from 'react';
import { View, Text, StyleSheet, type ViewStyle, type StyleProp } from 'react-native';
import { useTheme } from '../../theme';
import { Modal } from './Modal';
import { Button } from '../ui/Button';
import { MenuButton } from '../ui/MenuButton';

export interface PauseOverlayProps {
  /** Visibility state */
  visible: boolean;
  /** Resume game handler */
  onResume: () => void;
  /** Restart game handler */
  onRestart: () => void;
  /** Quit game handler */
  onQuit: () => void;
  /** Settings handler (optional) */
  onSettings?: () => void;
  /** Custom title */
  title?: string;
  /** Show settings button */
  showSettings?: boolean;
  /** Custom content to render below buttons */
  children?: React.ReactNode;
  /** Custom container style */
  style?: StyleProp<ViewStyle>;
  /** Test ID */
  testID?: string;
}

/**
 * Pause Overlay Component
 *
 * @example
 * ```tsx
 * <PauseOverlay
 *   visible={isPaused}
 *   onResume={() => setIsPaused(false)}
 *   onRestart={handleRestart}
 *   onQuit={handleQuit}
 *   onSettings={() => setShowSettings(true)}
 * />
 * ```
 */
export function PauseOverlay({
  visible,
  onResume,
  onRestart,
  onQuit,
  onSettings,
  title = 'PAUSED',
  showSettings = true,
  children,
  style,
  testID,
}: PauseOverlayProps) {
  const { theme } = useTheme();
  const { colors, typography, spacing } = theme;

  return (
    <Modal
      visible={visible}
      position="center"
      animation="scale"
      backdrop
      closeOnBackdrop={false}
      testID={testID}
      contentStyle={[styles.content, style]}
    >
      <View style={styles.container}>
        {/* Title */}
        <Text
          style={[
            styles.title,
            {
              color: colors.text,
              fontSize: typography.fontSize.xxl,
              fontWeight: typography.fontWeight.bold,
              marginBottom: spacing.xl,
            },
          ]}
        >
          {title}
        </Text>

        {/* Buttons */}
        <View style={[styles.buttons, { gap: spacing.md }]}>
          <Button
            title="Resume"
            onPress={onResume}
            variant="primary"
            size="lg"
            fullWidth
          />

          <Button
            title="Restart"
            onPress={onRestart}
            variant="secondary"
            size="lg"
            fullWidth
          />

          {showSettings && onSettings && (
            <Button
              title="Settings"
              onPress={onSettings}
              variant="ghost"
              size="md"
              fullWidth
            />
          )}

          <View style={{ height: spacing.sm }} />

          <Button
            title="Quit"
            onPress={onQuit}
            variant="danger"
            size="md"
            fullWidth
          />
        </View>

        {/* Custom content */}
        {children && (
          <View style={[styles.customContent, { marginTop: spacing.lg }]}>
            {children}
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  content: {
    minWidth: 280,
  },
  container: {
    alignItems: 'center',
  },
  title: {
    textAlign: 'center',
    letterSpacing: 2,
  },
  buttons: {
    width: '100%',
  },
  customContent: {
    width: '100%',
  },
});
