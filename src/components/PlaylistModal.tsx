import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { RADIUS, SPACING, TYPOGRAPHY } from '../theme/tokens';

interface PlaylistModalProps {
  visible: boolean;
  title: string;
  initialName?: string;
  submitLabel?: string;
  onCancel: () => void;
  onSubmit: (name: string) => void;
}

export function PlaylistModal({
  visible,
  title,
  initialName = '',
  submitLabel = 'Save',
  onCancel,
  onSubmit,
}: PlaylistModalProps) {
  const { colors } = useTheme();
  const [name, setName] = useState(initialName);

  useEffect(() => {
    if (visible) {
      setName(initialName);
    }
  }, [visible, initialName]);

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.backdrop, { backgroundColor: colors.scrim }]}
      >
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surfaceContainerHigh },
          ]}
        >
          <Text style={[TYPOGRAPHY.headlineSm, { color: colors.onSurface }]}>
            {title}
          </Text>

          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Playlist name"
            placeholderTextColor={colors.outline}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={handleSave}
            style={[
              TYPOGRAPHY.bodyLg,
              styles.input,
              {
                backgroundColor: colors.surfaceContainerLow,
                color: colors.onSurface,
                borderColor: colors.outlineVariant,
              },
            ]}
          />

          <View style={styles.actions}>
            <Pressable
              onPress={onCancel}
              style={({ pressed }) => [
                styles.btn,
                {
                  backgroundColor: colors.surfaceContainerHighest,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={[TYPOGRAPHY.labelLg, { color: colors.onSurface }]}>
                Cancel
              </Text>
            </Pressable>

            <Pressable
              onPress={handleSave}
              disabled={!name.trim()}
              style={({ pressed }) => [
                styles.btn,
                {
                  backgroundColor: name.trim()
                    ? colors.primaryContainer
                    : colors.surfaceContainerHighest,
                  opacity: !name.trim() ? 0.5 : pressed ? 0.88 : 1,
                },
              ]}
            >
              <Text
                style={[
                  TYPOGRAPHY.labelLg,
                  {
                    color: name.trim()
                      ? colors.onPrimaryContainer
                      : colors.onSurfaceVariant,
                  },
                ]}
              >
                {submitLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.pageMargin,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: RADIUS.xxl,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  input: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
  },
  btn: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
});
