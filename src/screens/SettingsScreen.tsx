import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { EqPreset, RepeatMode } from '../types/music';
import {
  ACCENT_PALETTES,
  AccentKey,
  LAYOUT,
  RADIUS,
  SPACING,
  TYPOGRAPHY,
  ThemeMode,
} from '../theme/tokens';
import { useTheme } from '../theme/ThemeContext';
import { usePlayer } from '../context/MusicPlayerContext';
import { formatBytes } from '../utils/format';

const SPEEDS = [0.75, 1.0, 1.25, 1.5, 2.0];
const EQ_PRESETS: EqPreset[] = [
  'Flat',
  'Acoustic',
  'Bass Boost',
  'Vocal Clarity',
  'Electronic',
  'Late Night',
];
const THEME_MODES: { key: ThemeMode; label: string }[] = [
  { key: 'dark', label: 'Dark' },
  { key: 'light', label: 'Light' },
  { key: 'system', label: 'System' },
];
const REPEAT_OPTIONS: { key: RepeatMode; label: string }[] = [
  { key: 'off', label: 'Off' },
  { key: 'all', label: 'Repeat all' },
  { key: 'one', label: 'Repeat one' },
];

export function SettingsScreen() {
  const { colors } = useTheme();
  const {
    settings,
    updateSettings,
    tracks,
    lastScanAt,
    isScanning,
    permissionStatus,
    rescanLibrary,
    importAudioFiles,
    openDeviceSettings,
  } = usePlayer();

  const totalBytes = useMemo(
    () => tracks.reduce((sum, t) => sum + (t.fileSize ?? 0), 0),
    [tracks]
  );

  const lastScanLabel = lastScanAt
    ? new Date(lastScanAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      })
    : 'Not yet scanned';

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: LAYOUT.bottomClearance + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text
          style={[
            TYPOGRAPHY.headlineLg,
            { color: colors.onSurface, marginBottom: SPACING.lg },
          ]}
        >
          Settings
        </Text>

        {/* Playback */}
        <Text
          style={[
            TYPOGRAPHY.monoSm,
            styles.groupTitle,
            { color: colors.secondary },
          ]}
        >
          PLAYBACK
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surfaceContainerLow },
          ]}
        >
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={[TYPOGRAPHY.titleMd, { color: colors.onSurface }]}>
                Gapless playback
              </Text>
              <Text
                style={[TYPOGRAPHY.bodySm, { color: colors.onSurfaceVariant }]}
              >
                Minimize silence between consecutive tracks
              </Text>
            </View>
            <Switch
              value={settings.gaplessPlayback}
              onValueChange={(v) => updateSettings({ gaplessPlayback: v })}
              trackColor={{
                false: colors.surfaceContainerHighest,
                true: colors.primaryContainer,
              }}
              thumbColor={colors.onPrimaryContainer}
            />
          </View>

          <View
            style={[
              styles.divider,
              { backgroundColor: colors.outlineVariant + '33' },
            ]}
          />

          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={[TYPOGRAPHY.titleMd, { color: colors.onSurface }]}>
                Default shuffle
              </Text>
              <Text
                style={[TYPOGRAPHY.bodySm, { color: colors.onSurfaceVariant }]}
              >
                Start new sessions with shuffle enabled
              </Text>
            </View>
            <Switch
              value={settings.defaultShuffle}
              onValueChange={(v) => updateSettings({ defaultShuffle: v })}
              trackColor={{
                false: colors.surfaceContainerHighest,
                true: colors.primaryContainer,
              }}
              thumbColor={colors.onPrimaryContainer}
            />
          </View>

          <View
            style={[
              styles.divider,
              { backgroundColor: colors.outlineVariant + '33' },
            ]}
          />

          <View style={styles.optionBlock}>
            <Text style={[TYPOGRAPHY.titleMd, { color: colors.onSurface }]}>
              Default repeat mode
            </Text>
            <View style={styles.chipsRow}>
              {REPEAT_OPTIONS.map((opt) => {
                const active = settings.defaultRepeatMode === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => updateSettings({ defaultRepeatMode: opt.key })}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active
                          ? colors.primaryContainer
                          : colors.surfaceContainerHigh,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        TYPOGRAPHY.labelMd,
                        {
                          color: active
                            ? colors.onPrimaryContainer
                            : colors.onSurfaceVariant,
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* Audio */}
        <Text
          style={[
            TYPOGRAPHY.monoSm,
            styles.groupTitle,
            { color: colors.secondary },
          ]}
        >
          AUDIO
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surfaceContainerLow },
          ]}
        >
          <View style={styles.optionBlock}>
            <View style={styles.labelRow}>
              <Ionicons name="speedometer-outline" size={18} color={colors.primary} />
              <Text style={[TYPOGRAPHY.titleMd, { color: colors.onSurface }]}>
                Playback speed
              </Text>
            </View>
            <View style={styles.chipsRow}>
              {SPEEDS.map((spd) => {
                const active = settings.playbackSpeed === spd;
                return (
                  <Pressable
                    key={spd}
                    onPress={() => updateSettings({ playbackSpeed: spd })}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active
                          ? colors.primaryContainer
                          : colors.surfaceContainerHigh,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        TYPOGRAPHY.monoSm,
                        {
                          color: active
                            ? colors.onPrimaryContainer
                            : colors.onSurfaceVariant,
                        },
                      ]}
                    >
                      {spd.toFixed(2)}x
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View
            style={[
              styles.divider,
              { backgroundColor: colors.outlineVariant + '33' },
            ]}
          />

          <View style={styles.optionBlock}>
            <View style={styles.labelRow}>
              <Ionicons name="options-outline" size={18} color={colors.primary} />
              <Text style={[TYPOGRAPHY.titleMd, { color: colors.onSurface }]}>
                Equalizer profile
              </Text>
            </View>
            <View style={styles.chipsRow}>
              {EQ_PRESETS.map((preset) => {
                const active = settings.eqPreset === preset;
                return (
                  <Pressable
                    key={preset}
                    onPress={() => updateSettings({ eqPreset: preset })}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active
                          ? colors.primaryContainer
                          : colors.surfaceContainerHigh,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        TYPOGRAPHY.labelSm,
                        {
                          color: active
                            ? colors.onPrimaryContainer
                            : colors.onSurfaceVariant,
                        },
                      ]}
                    >
                      {preset}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* Appearance */}
        <Text
          style={[
            TYPOGRAPHY.monoSm,
            styles.groupTitle,
            { color: colors.secondary },
          ]}
        >
          APPEARANCE
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surfaceContainerLow },
          ]}
        >
          <View style={styles.optionBlock}>
            <Text style={[TYPOGRAPHY.titleMd, { color: colors.onSurface }]}>
              Theme
            </Text>
            <View style={styles.chipsRow}>
              {THEME_MODES.map((m) => {
                const active = settings.themeMode === m.key;
                return (
                  <Pressable
                    key={m.key}
                    onPress={() => updateSettings({ themeMode: m.key })}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active
                          ? colors.primaryContainer
                          : colors.surfaceContainerHigh,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        TYPOGRAPHY.labelMd,
                        {
                          color: active
                            ? colors.onPrimaryContainer
                            : colors.onSurfaceVariant,
                        },
                      ]}
                    >
                      {m.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View
            style={[
              styles.divider,
              { backgroundColor: colors.outlineVariant + '33' },
            ]}
          />

          <View style={styles.optionBlock}>
            <Text style={[TYPOGRAPHY.titleMd, { color: colors.onSurface }]}>
              Accent color
            </Text>
            <View style={styles.swatchRow}>
              {(Object.keys(ACCENT_PALETTES) as AccentKey[]).map((key) => {
                const palette = ACCENT_PALETTES[key];
                const active = settings.accentKey === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => updateSettings({ accentKey: key })}
                    style={[
                      styles.swatch,
                      {
                        backgroundColor: palette.container,
                        borderColor: active ? colors.onSurface : 'transparent',
                        borderWidth: active ? 2.5 : 0,
                      },
                    ]}
                    accessibilityLabel={palette.label}
                  >
                    {active && (
                      <Ionicons
                        name="checkmark"
                        size={16}
                        color={palette.onContainer}
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View
            style={[
              styles.divider,
              { backgroundColor: colors.outlineVariant + '33' },
            ]}
          />

          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={[TYPOGRAPHY.titleMd, { color: colors.onSurface }]}>
                Reduce motion
              </Text>
              <Text
                style={[TYPOGRAPHY.bodySm, { color: colors.onSurfaceVariant }]}
              >
                Disable waveform and bounce animations
              </Text>
            </View>
            <Switch
              value={settings.reduceMotion}
              onValueChange={(v) => updateSettings({ reduceMotion: v })}
              trackColor={{
                false: colors.surfaceContainerHighest,
                true: colors.primaryContainer,
              }}
              thumbColor={colors.onPrimaryContainer}
            />
          </View>
        </View>

        {/* Library */}
        <Text
          style={[
            TYPOGRAPHY.monoSm,
            styles.groupTitle,
            { color: colors.secondary },
          ]}
        >
          LIBRARY
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surfaceContainerLow },
          ]}
        >
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={[TYPOGRAPHY.titleMd, { color: colors.onSurface }]}>
                Rescan local music
              </Text>
              <Text
                style={[TYPOGRAPHY.bodySm, { color: colors.onSurfaceVariant }]}
              >
                Last scan: {lastScanLabel} • {tracks.length} tracks
              </Text>
            </View>
            <Pressable
              onPress={rescanLibrary}
              disabled={isScanning}
              style={[
                styles.chip,
                { backgroundColor: colors.primaryContainer },
              ]}
            >
              <Text
                style={[
                  TYPOGRAPHY.labelMd,
                  { color: colors.onPrimaryContainer },
                ]}
              >
                {isScanning ? 'Scanning…' : 'Rescan'}
              </Text>
            </Pressable>
          </View>

          <View
            style={[
              styles.divider,
              { backgroundColor: colors.outlineVariant + '33' },
            ]}
          />

          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={[TYPOGRAPHY.titleMd, { color: colors.onSurface }]}>
                Import local files
              </Text>
              <Text
                style={[TYPOGRAPHY.bodySm, { color: colors.onSurfaceVariant }]}
              >
                Pick MP3, FLAC, M4A, WAV, or OGG files
              </Text>
            </View>
            <Pressable
              onPress={importAudioFiles}
              style={[
                styles.chip,
                { backgroundColor: colors.surfaceContainerHigh },
              ]}
            >
              <Text style={[TYPOGRAPHY.labelMd, { color: colors.primary }]}>
                Import
              </Text>
            </Pressable>
          </View>
        </View>

        {/* About & storage */}
        <Text
          style={[
            TYPOGRAPHY.monoSm,
            styles.groupTitle,
            { color: colors.secondary },
          ]}
        >
          ABOUT & STORAGE
        </Text>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surfaceContainerLow },
          ]}
        >
          <View style={styles.infoRow}>
            <Text style={[TYPOGRAPHY.bodyMd, { color: colors.onSurfaceVariant }]}>
              Indexed audio size
            </Text>
            <Text style={[TYPOGRAPHY.monoSm, { color: colors.onSurface }]}>
              {totalBytes > 0 ? formatBytes(totalBytes) : `${tracks.length} local files`}
            </Text>
          </View>
          <View
            style={[
              styles.divider,
              { backgroundColor: colors.outlineVariant + '33' },
            ]}
          />
          <View style={styles.infoRow}>
            <Text style={[TYPOGRAPHY.bodyMd, { color: colors.onSurfaceVariant }]}>
              Media permission
            </Text>
            <Pressable onPress={openDeviceSettings}>
              <Text
                style={[
                  TYPOGRAPHY.labelMd,
                  {
                    color:
                      permissionStatus === 'granted'
                        ? colors.success
                        : colors.primary,
                  },
                ]}
              >
                {permissionStatus === 'granted' ? 'Granted' : 'Manage'}
              </Text>
            </Pressable>
          </View>
          <View
            style={[
              styles.divider,
              { backgroundColor: colors.outlineVariant + '33' },
            ]}
          />
          <View style={styles.infoRow}>
            <Text style={[TYPOGRAPHY.bodyMd, { color: colors.onSurfaceVariant }]}>
              Privacy
            </Text>
            <Text style={[TYPOGRAPHY.labelMd, { color: colors.onSurface }]}>
              100% offline • No telemetry
            </Text>
          </View>
          <View
            style={[
              styles.divider,
              { backgroundColor: colors.outlineVariant + '33' },
            ]}
          />
          <View style={styles.infoRow}>
            <Text style={[TYPOGRAPHY.bodyMd, { color: colors.onSurfaceVariant }]}>
              Engine
            </Text>
            <Text style={[TYPOGRAPHY.monoSm, { color: colors.onSurface }]}>
              Vesper Audio Engine v1.0
            </Text>
          </View>
        </View>
      </ScrollView>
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
  },
  groupTitle: {
    letterSpacing: 0.8,
    marginBottom: SPACING.xs,
    marginTop: SPACING.md,
  },
  card: {
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  optionBlock: {
    gap: SPACING.xs,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
  },
  swatchRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  swatch: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
