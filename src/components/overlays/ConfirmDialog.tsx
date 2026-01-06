/**
 * Confirm Dialog Component
 *
 * Simple confirmation dialog with yes/no actions.
 */

import React from 'react';
import { View, Text, StyleSheet, type ViewStyle, type StyleProp } from 'react-native';
import { useTheme } from '../../theme';
import { Modal } from './Modal';
import { Button } from '../ui/Button';

export interface ConfirmDialogProps {
  /** Visibility state */
  visible: boolean;
  /** Dialog title */
  title: string;
  /** Dialog message */
  message: string;
  /** Confirm button text */
  confirmText?: string;
  /** Cancel button text */
  cancelText?: string;
  /** Confirm handler */
  onConfirm: () => void;
  /** Cancel handler */
  onCancel: () => void;
  /** Is this a destructive action? */
  destructive?: boolean;
  /** Custom container style */
  style?: StyleProp<ViewStyle>;
  /** Test ID */
  testID?: string;
}

/**
 * Confirm Dialog Component
 *
 * @example
 * ```tsx
 * <ConfirmDialog
 *   visible={showConfirm}
 *   title="Quit Game"
 *   message="Are you sure you want to quit? Your progress will be lost."
 *   confirmText="Quit"
 *   cancelText="Cancel"
 *   onConfirm={handleQuit}
 *   onCancel={() => setShowConfirm(false)}
 *   destructive
 * />
 * ```
 */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  destructive = false,
  style,
  testID,
}: ConfirmDialogProps) {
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
              fontSize: typography.fontSize.lg,
              fontWeight: typography.fontWeight.bold,
              marginBottom: spacing.sm,
            },
          ]}
        >
          {title}
        </Text>

        {/* Message */}
        <Text
          style={[
            styles.message,
            {
              color: colors.textSecondary,
              fontSize: typography.fontSize.md,
              marginBottom: spacing.xl,
            },
          ]}
        >
          {message}
        </Text>

        {/* Buttons */}
        <View style={[styles.buttons, { gap: spacing.sm }]}>
          <Button
            title={cancelText}
            onPress={onCancel}
            variant="ghost"
            size="md"
            style={styles.button}
          />

          <Button
            title={confirmText}
            onPress={onConfirm}
            variant={destructive ? 'danger' : 'primary'}
            size="md"
            style={styles.button}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  content: {
    minWidth: 280,
    maxWidth: 320,
  },
  container: {
    alignItems: 'center',
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    lineHeight: 22,
  },
  buttons: {
    flexDirection: 'row',
    width: '100%',
  },
  button: {
    flex: 1,
  },
});
