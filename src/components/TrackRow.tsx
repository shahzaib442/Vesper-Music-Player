import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Track } from '../types/music';
import { useTheme } from '../theme/ThemeContext';
import { formatDuration } from '../utils/format';
import { RADIUS, SPACING, TYPOGRAPHY } from '../theme/tokens';
import { Artwork } from './Artwork';
import { WaveformVisualizer } from './WaveformVisualizer';

interface TrackRowProps {
  track: Track;
  isCurrent?: boolean;
  isPlaying?: boolean;
  isFavorite?: boolean;
  onPress: () => void;
  onMorePress?: () => void;
  showFormatBadge?: boolean;
  trailing?: React.ReactNode;
}

export const TrackRow = React.memo(function TrackRow({
  track,
  isCurrent = false,
  isPlaying = false,
  isFavorite = false,
  onPress,
  onMorePress,
  showFormatBadge = true,
  trailing,
}: TrackRowProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: isCurrent
            ? colors.surfaceContainerHigh
            : pressed
              ? colors.surfaceContainer
              : 'transparent',
        },
      ]}
    >
      <View style={styles.artWrap}>
        <Artwork
          uri={track.artworkUri}
          seed={track.artworkSeed}
          size={48}
          borderRadius={RADIUS.md}
        />
        {isCurrent && (
          <View style={[styles.artOverlay, { borderRadius: RADIUS.md }]}>
            <WaveformVisualizer
              isPlaying={isPlaying}
              barCount={3}
              height={16}
              barWidth={3}
              gap={2}
              color={colors.secondary}
            />
          </View>
        )}
      </View>

      <View style={styles.meta}>
        <Text
          numberOfLines={1}
          style={[
            TYPOGRAPHY.titleMd,
            { color: isCurrent ? colors.primary : colors.onSurface },
          ]}
        >
          {track.title}
        </Text>
        <View style={styles.subtitleRow}>
          {isFavorite && (
            <Ionicons
              name="heart"
              size={11}
              color={colors.primary}
              style={{ marginRight: 4 }}
            />
          )}
          <Text
            numberOfLines={1}
            style={[TYPOGRAPHY.bodySm, styles.subtitle, { color: colors.onSurfaceVariant }]}
          >
            {track.artist}
            {showFormatBadge && track.format ? ` • ${track.format}` : ''}
          </Text>
        </View>
      </View>

      <View style={styles.right}>
        <Text style={[TYPOGRAPHY.monoSm, { color: colors.onSurfaceVariant }]}>
          {formatDuration(track.duration)}
        </Text>
        {trailing ?? (
          onMorePress ? (
            <Pressable
              onPress={onMorePress}
              hitSlop={10}
              style={({ pressed }) => [
                styles.moreBtn,
                { opacity: pressed ? 0.6 : 1 },
              ]}
              accessibilityLabel="More track options"
            >
              <Ionicons
                name="ellipsis-vertical"
                size={18}
                color={colors.onSurfaceVariant}
              />
            </Pressable>
          ) : null
        )}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.xs,
    borderRadius: RADIUS.lg,
    gap: SPACING.sm,
  },
  artWrap: {
    position: 'relative',
  },
  artOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(14, 14, 19, 0.56)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subtitle: {
    flexShrink: 1,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  moreBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
