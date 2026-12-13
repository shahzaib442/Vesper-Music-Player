import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { usePlayer } from '../context/MusicPlayerContext';
import { RADIUS, SPACING, TYPOGRAPHY } from '../theme/tokens';

const FEATURES: { icon: keyof typeof Ionicons.glyphMap; text: string }[] = [
  { icon: 'folder-open-outline', text: 'Play music stored on your device' },
  { icon: 'library-outline', text: 'Organize albums, artists, and folders' },
  { icon: 'heart-outline', text: 'Create playlists and save favorites' },
  { icon: 'cloud-offline-outline', text: 'Uninterrupted offline background playback' },
];

export function OnboardingScreen() {
  const { colors } = useTheme();
  const {
    permissionStatus,
    requestPermissionAndScan,
    openDeviceSettings,
    importAudioFiles,
    completeOnboarding,
  } = usePlayer();
  const [busy, setBusy] = useState(false);

  const isDenied = permissionStatus === 'denied';

  const handleAllow = async () => {
    setBusy(true);
    const status = await requestPermissionAndScan();
    setBusy(false);
    if (status === 'granted') {
      completeOnboarding();
    }
  };

  const handleImport = async () => {
    setBusy(true);
    const count = await importAudioFiles();
    setBusy(false);
    if (count > 0) {
      completeOnboarding();
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <Image
              source={require('../../assets/icon.png')}
              style={styles.brandMark}
              resizeMode="cover"
            />
            <Text style={[TYPOGRAPHY.headlineSm, { color: colors.onSurface }]}>
              Vesper
            </Text>
          </View>

          <Pressable onPress={completeOnboarding} hitSlop={10}>
            <Text
              style={[TYPOGRAPHY.labelLg, { color: colors.onSurfaceVariant }]}
            >
              Skip
            </Text>
          </Pressable>
        </View>

        {/* Pill badge */}
        <View
          style={[
            styles.badge,
            { backgroundColor: colors.surfaceContainerHigh },
          ]}
        >
          <Ionicons name="disc-outline" size={14} color={colors.secondary} />
          <Text style={[TYPOGRAPHY.monoSm, { color: colors.secondary }]}>
            OFFLINE-FIRST AUDIO
          </Text>
        </View>

        {/* Hero */}
        <Text
          style={[
            TYPOGRAPHY.displayLg,
            styles.headline,
            { color: colors.onSurface },
          ]}
        >
          Your music library, pure and offline.
        </Text>
        <Text
          style={[
            TYPOGRAPHY.bodyLg,
            styles.lead,
            { color: colors.onSurfaceVariant },
          ]}
        >
          Play FLAC, MP3, AAC, M4A, WAV, and OGG files stored directly on your
          device with zero accounts, ads, or buffering.
        </Text>

        {/* Feature list */}
        <View
          style={[
            styles.featureCard,
            { backgroundColor: colors.surfaceContainerLow },
          ]}
        >
          {FEATURES.map((item) => (
            <View key={item.text} style={styles.featureRow}>
              <View
                style={[
                  styles.featureIcon,
                  { backgroundColor: colors.surfaceContainerHigh },
                ]}
              >
                <Ionicons name={item.icon} size={18} color={colors.primary} />
              </View>
              <Text
                style={[
                  TYPOGRAPHY.bodyMd,
                  styles.featureText,
                  { color: colors.onSurface },
                ]}
              >
                {item.text}
              </Text>
            </View>
          ))}
        </View>

        {/* Denied state card */}
        {isDenied && (
          <View
            style={[
              styles.deniedCard,
              {
                backgroundColor: colors.surfaceContainer,
                borderColor: colors.error + '66',
              },
            ]}
          >
            <View style={styles.deniedHeader}>
              <Ionicons name="lock-closed" size={18} color={colors.error} />
              <Text style={[TYPOGRAPHY.titleMd, { color: colors.onSurface }]}>
                Audio library access is paused
              </Text>
            </View>
            <Text
              style={[
                TYPOGRAPHY.bodySm,
                { color: colors.onSurfaceVariant, lineHeight: 19 },
              ]}
            >
              Vesper only reads local audio files to build your library. Your
              music never leaves your device. Enable media access in system
              settings whenever you are ready, or import audio files manually.
            </Text>
            <View style={styles.deniedActions}>
              <Pressable
                onPress={openDeviceSettings}
                style={[
                  styles.secondaryBtn,
                  { backgroundColor: colors.surfaceContainerHighest },
                ]}
              >
                <Text
                  style={[TYPOGRAPHY.labelMd, { color: colors.onSurface }]}
                >
                  Open device settings
                </Text>
              </Pressable>
              <Pressable
                onPress={handleImport}
                style={[
                  styles.secondaryBtn,
                  { backgroundColor: colors.surfaceContainerHigh },
                ]}
              >
                <Text style={[TYPOGRAPHY.labelMd, { color: colors.primary }]}>
                  Import files
                </Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom CTA */}
      <View
        style={[
          styles.footer,
          {
            backgroundColor: colors.background,
            borderTopColor: colors.outlineVariant + '33',
          },
        ]}
      >
        <View style={styles.privacyRow}>
          <Ionicons
            name="shield-checkmark-outline"
            size={15}
            color={colors.secondary}
          />
          <Text
            style={[
              TYPOGRAPHY.bodySm,
              styles.privacyText,
              { color: colors.onSurfaceVariant },
            ]}
          >
            We ask for media library permission solely to scan your local audio
            folders and play your music offline.
          </Text>
        </View>

        <Pressable
          onPress={isDenied ? completeOnboarding : handleAllow}
          disabled={busy}
          style={({ pressed }) => [
            styles.primaryBtn,
            {
              backgroundColor: colors.primaryContainer,
              opacity: busy ? 0.7 : pressed ? 0.9 : 1,
            },
          ]}
        >
          <Ionicons
            name={isDenied ? 'arrow-forward' : 'checkmark-circle'}
            size={18}
            color={colors.onPrimaryContainer}
          />
          <Text
            style={[
              TYPOGRAPHY.labelLg,
              { color: colors.onPrimaryContainer },
            ]}
          >
            {isDenied
              ? 'Continue without library'
              : busy
                ? 'Scanning library…'
                : 'Allow music library access'}
          </Text>
        </Pressable>

        {!isDenied && (
          <Pressable
            onPress={handleImport}
            disabled={busy}
            style={({ pressed }) => [
              styles.textBtn,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Text style={[TYPOGRAPHY.labelMd, { color: colors.primary }]}>
              Or pick audio files manually
            </Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: SPACING.pageMargin,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xl,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xl,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  brandMark: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.md,
  },
  headline: {
    marginBottom: SPACING.sm,
  },
  lead: {
    marginBottom: SPACING.lg,
  },
  featureCard: {
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  featureIcon: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    flex: 1,
  },
  deniedCard: {
    marginTop: SPACING.md,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    padding: SPACING.md,
    gap: SPACING.xs,
  },
  deniedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  deniedActions: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
  },
  secondaryBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  footer: {
    paddingHorizontal: SPACING.pageMargin,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: SPACING.sm,
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.xs,
  },
  privacyText: {
    flex: 1,
  },
  primaryBtn: {
    height: 52,
    borderRadius: RADIUS.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
  },
  textBtn: {
    alignItems: 'center',
    paddingVertical: 4,
  },
});
