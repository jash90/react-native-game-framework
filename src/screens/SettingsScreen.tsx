/**
 * Settings Screen Template
 *
 * Settings screen with sections, toggles, and controls.
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  type ViewStyle,
  type StyleProp,
} from 'react-native';
import { useTheme } from '../theme';
import { BaseScreen } from './BaseScreen';
import { Button } from '../components/ui/Button';
import { IconButton } from '../components/ui/IconButton';

export type SettingType = 'toggle' | 'select' | 'action' | 'slider' | 'custom';

export interface SettingItem {
  /** Unique key */
  key: string;
  /** Setting type */
  type: SettingType;
  /** Setting label */
  label: string;
  /** Description text */
  description?: string;
  /** Current value (for toggle/select) */
  value?: boolean | string | number;
  /** Options (for select type) */
  options?: { label: string; value: string }[];
  /** Change handler */
  onChange?: (value: boolean | string | number) => void;
  /** Press handler (for action type) */
  onPress?: () => void;
  /** Custom render (for custom type) */
  render?: () => React.ReactNode;
  /** Is setting disabled */
  disabled?: boolean;
  /** Icon */
  icon?: React.ReactNode;
}

export interface SettingsSection {
  /** Section key */
  key: string;
  /** Section title */
  title: string;
  /** Settings in this section */
  items: SettingItem[];
}

export interface SettingsScreenProps {
  /** Screen title */
  title?: string;
  /** Settings sections */
  sections: SettingsSection[];
  /** Show back button */
  showBackButton?: boolean;
  /** Back button handler */
  onBack?: () => void;
  /** Render custom header */
  renderHeader?: () => React.ReactNode;
  /** Render footer */
  renderFooter?: () => React.ReactNode;
  /** Custom container style */
  style?: StyleProp<ViewStyle>;
  /** Test ID */
  testID?: string;
}

/**
 * Settings Screen Template
 *
 * @example
 * ```tsx
 * <SettingsScreen
 *   title="Settings"
 *   showBackButton
 *   onBack={handleBack}
 *   sections={[
 *     {
 *       key: 'audio',
 *       title: 'Audio',
 *       items: [
 *         { key: 'sound', type: 'toggle', label: 'Sound Effects', value: soundEnabled, onChange: setSoundEnabled },
 *         { key: 'music', type: 'toggle', label: 'Music', value: musicEnabled, onChange: setMusicEnabled },
 *       ],
 *     },
 *     {
 *       key: 'gameplay',
 *       title: 'Gameplay',
 *       items: [
 *         { key: 'haptics', type: 'toggle', label: 'Haptic Feedback', value: hapticsEnabled, onChange: setHapticsEnabled },
 *         { key: 'difficulty', type: 'select', label: 'Difficulty', value: difficulty, options: [...], onChange: setDifficulty },
 *       ],
 *     },
 *   ]}
 * />
 * ```
 */
export function SettingsScreen({
  title = 'Settings',
  sections,
  showBackButton = false,
  onBack,
  renderHeader,
  renderFooter,
  style,
  testID,
}: SettingsScreenProps) {
  const { theme } = useTheme();
  const { colors, typography, spacing, borderRadius } = theme;

  return (
    <BaseScreen safeArea style={style} testID={testID}>
      {/* Header */}
      {renderHeader ? (
        renderHeader()
      ) : (
        <View
          style={[
            styles.header,
            {
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.md,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            },
          ]}
        >
          {showBackButton && onBack && (
            <IconButton
              icon={<Text style={{ fontSize: 20 }}>←</Text>}
              onPress={onBack}
              variant="ghost"
              size="md"
              accessibilityLabel="Go back"
            />
          )}
          <Text
            style={[
              styles.title,
              {
                color: colors.text,
                fontSize: typography.fontSize.xl,
                fontWeight: typography.fontWeight.bold,
                marginLeft: showBackButton ? spacing.sm : 0,
              },
            ]}
          >
            {title}
          </Text>
          <View style={styles.headerSpacer} />
        </View>
      )}

      {/* Settings Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { padding: spacing.md }]}
        showsVerticalScrollIndicator={false}
      >
        {sections.map((section, sectionIndex) => (
          <View
            key={section.key}
            style={[
              styles.section,
              { marginBottom: sectionIndex < sections.length - 1 ? spacing.xl : 0 },
            ]}
          >
            {/* Section Title */}
            <Text
              style={[
                styles.sectionTitle,
                {
                  color: colors.textSecondary,
                  fontSize: typography.fontSize.sm,
                  fontWeight: typography.fontWeight.semibold,
                  marginBottom: spacing.sm,
                  marginLeft: spacing.sm,
                },
              ]}
            >
              {section.title.toUpperCase()}
            </Text>

            {/* Section Items */}
            <View
              style={[
                styles.sectionContent,
                {
                  backgroundColor: colors.surface,
                  borderRadius: borderRadius.lg,
                  overflow: 'hidden',
                },
              ]}
            >
              {section.items.map((item, itemIndex) => (
                <SettingRow
                  key={item.key}
                  item={item}
                  isLast={itemIndex === section.items.length - 1}
                />
              ))}
            </View>
          </View>
        ))}

        {/* Footer */}
        {renderFooter && (
          <View style={[styles.footer, { marginTop: spacing.xl }]}>
            {renderFooter()}
          </View>
        )}
      </ScrollView>
    </BaseScreen>
  );
}

interface SettingRowProps {
  item: SettingItem;
  isLast: boolean;
}

function SettingRow({ item, isLast }: SettingRowProps) {
  const { theme } = useTheme();
  const { colors, typography, spacing } = theme;

  const renderControl = () => {
    switch (item.type) {
      case 'toggle':
        return (
          <Switch
            value={item.value as boolean}
            onValueChange={(value) => item.onChange?.(value)}
            disabled={item.disabled}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.surface}
          />
        );

      case 'select':
        const selectedOption = item.options?.find((opt) => opt.value === item.value);
        return (
          <TouchableOpacity
            onPress={() => {
              // Cycle through options for simplicity
              const currentIndex = item.options?.findIndex((opt) => opt.value === item.value) ?? -1;
              const nextIndex = (currentIndex + 1) % (item.options?.length ?? 1);
              const nextValue = item.options?.[nextIndex]?.value;
              if (nextValue !== undefined) {
                item.onChange?.(nextValue);
              }
            }}
            disabled={item.disabled}
            style={styles.selectButton}
          >
            <Text
              style={[
                styles.selectValue,
                {
                  color: item.disabled ? colors.textSecondary : colors.primary,
                  fontSize: typography.fontSize.md,
                },
              ]}
            >
              {selectedOption?.label ?? String(item.value)}
            </Text>
            <Text style={{ color: colors.textSecondary, marginLeft: 4 }}>▼</Text>
          </TouchableOpacity>
        );

      case 'action':
        return (
          <TouchableOpacity onPress={item.onPress} disabled={item.disabled}>
            <Text style={{ color: colors.primary, fontSize: typography.fontSize.md }}>
              →
            </Text>
          </TouchableOpacity>
        );

      case 'custom':
        return item.render?.() ?? null;

      default:
        return null;
    }
  };

  const isInteractive = item.type === 'action';

  const content = (
    <View
      style={[
        styles.row,
        {
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.md,
          borderBottomWidth: isLast ? 0 : StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
          opacity: item.disabled ? 0.5 : 1,
        },
      ]}
    >
      {/* Icon */}
      {item.icon && <View style={[styles.rowIcon, { marginRight: spacing.sm }]}>{item.icon}</View>}

      {/* Label & Description */}
      <View style={styles.rowContent}>
        <Text
          style={[
            styles.rowLabel,
            {
              color: colors.text,
              fontSize: typography.fontSize.md,
            },
          ]}
        >
          {item.label}
        </Text>
        {item.description && (
          <Text
            style={[
              styles.rowDescription,
              {
                color: colors.textSecondary,
                fontSize: typography.fontSize.sm,
                marginTop: 2,
              },
            ]}
          >
            {item.description}
          </Text>
        )}
      </View>

      {/* Control */}
      <View style={styles.rowControl}>{renderControl()}</View>
    </View>
  );

  if (isInteractive && item.onPress) {
    return (
      <TouchableOpacity onPress={item.onPress} disabled={item.disabled}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    flex: 1,
  },
  headerSpacer: {
    width: 44,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  section: {},
  sectionTitle: {
    letterSpacing: 1,
  },
  sectionContent: {},
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowIcon: {},
  rowContent: {
    flex: 1,
  },
  rowLabel: {},
  rowDescription: {},
  rowControl: {
    marginLeft: 12,
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectValue: {},
  footer: {
    alignItems: 'center',
  },
});
