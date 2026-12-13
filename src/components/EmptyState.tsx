import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { RADIUS, SPACING, TYPOGRAPHY } from '../theme/tokens';

interface EmptyStateProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  primaryLabel?: string;
  onPrimaryPress?: () => void;
  secondaryLabel?: string;
  onSecondaryPress?: () => void;
  compact?: boolean;
}

export function EmptyState({
  icon,
  title,
  description,
  primaryLabel,
  onPrimaryPress,
  secondaryLabel,
  onSecondaryPress,
  compact = false,
}: EmptyStateProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surfaceContainer,
          paddingVertical: compact ? SPACING.lg : SPACING.xl,
        },
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          { backgroundColor: colors.surfaceContainerHigh },
        ]}
      >
        <Ionicons name={icon} size={28} color={colors.primary} />
      </View>

      <Text style={[TYPOGRAPHY.headlineSm, styles.title, { color: colors.onSurface }]}>
        {title}
      </Text>
      <Text
        style={[
          TYPOGRAPHY.bodyMd,
          styles.description,
          { color: colors.onSurfaceVariant },
        ]}
      >
        {description}
      </Text>

      {(primaryLabel || secondaryLabel) && (
        <View style={styles.actions}>
          {primaryLabel && onPrimaryPress && (
            <Pressable
              onPress={onPrimaryPress}
              style={({ pressed }) => [
                styles.primaryBtn,
                {
                  backgroundColor: colors.primaryContainer,
                  opacity: pressed ? 0.88 : 1,
                },
              ]}
            >
              <Text
                style={[
                  TYPOGRAPHY.labelLg,
                  { color: colors.onPrimaryContainer },
                ]}
              >
                {primaryLabel}
              </Text>
            </Pressable>
          )}
          {secondaryLabel && onSecondaryPress && (
            <Pressable
              onPress={onSecondaryPress}
              style={({ pressed }) => [
                styles.secondaryBtn,
                {
                  backgroundColor: colors.surfaceContainerHigh,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text style={[TYPOGRAPHY.labelLg, { color: colors.onSurface }]}>
                {secondaryLabel}
              </Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
  },
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  title: {
    textAlign: 'center',
  },
  description: {
    textAlign: 'center',
    maxWidth: 280,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  primaryBtn: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  secondaryBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
});
