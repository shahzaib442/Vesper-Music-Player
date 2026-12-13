import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Track } from '../types/music';
import { useTheme } from '../theme/ThemeContext';
import { usePlaybackPosition } from '../context/MusicPlayerContext';
import { LAYOUT, RADIUS, SPACING, TYPOGRAPHY } from '../theme/tokens';
import { Artwork } from './Artwork';

interface MiniPlayerProps {
  track: Track;
  isPlaying: boolean;
  onPress: () => void;
  onPlayPause: () => void;
  onNext: () => void;
  onClose: () => void;
}

export const MiniPlayer = React.memo(function MiniPlayer({
  track,
  isPlaying,
  onPress,
  onPlayPause,
  onNext,
  onClose,
}: MiniPlayerProps) {
  const { colors } = useTheme();
  const { position, duration } = usePlaybackPosition();
  const total = duration > 0 ? duration : track.duration;
  const progress =
    total > 0 ? Math.min(100, Math.max(0, (position / total) * 100)) : 0;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        {
          backgroundColor: colors.surfaceContainerHigh,
          borderColor: colors.outlineVariant + '55',
          opacity: pressed ? 0.96 : 1,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Now playing ${track.title} by ${track.artist}. Tap to expand.`}
    >
      {/* Top progress indicator */}
      <View
        style={[
          styles.progressTrack,
          { backgroundColor: colors.surfaceContainerHighest },
        ]}
      >
        <View
          style={[
            styles.progressFill,
            {
              width: `${progress}%`,
              backgroundColor: colors.primaryContainer,
            },
          ]}
        />
      </View>

      <View style={styles.content}>
        <Artwork
          uri={track.artworkUri}
          seed={track.artworkSeed}
          size={42}
          borderRadius={RADIUS.md}
        />

        <View style={styles.meta}>
          <Text
            numberOfLines={1}
            style={[TYPOGRAPHY.titleMd, { color: colors.onSurface, fontSize: 14, lineHeight: 18 }]}
          >
            {track.title}
          </Text>
          <Text
            numberOfLines={1}
            style={[TYPOGRAPHY.bodySm, { color: colors.onSurfaceVariant }]}
          >
            {track.artist}
          </Text>
        </View>

        <View style={styles.controls}>
          <Pressable
            onPress={(e) => {
              e.stopPropagation?.();
              onPlayPause();
            }}
            hitSlop={8}
            style={({ pressed }) => [
              styles.playBtn,
              {
                backgroundColor: colors.primaryContainer,
                transform: [{ scale: pressed ? 0.92 : 1 }],
              },
            ]}
            accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
          >
            <Ionicons
              name={isPlaying ? 'pause' : 'play'}
              size={18}
              color={colors.onPrimaryContainer}
              style={!isPlaying ? { marginLeft: 2 } : undefined}
            />
          </Pressable>

          <Pressable
            onPress={(e) => {
              e.stopPropagation?.();
              onNext();
            }}
            hitSlop={8}
            style={({ pressed }) => [
              styles.iconBtn,
              { opacity: pressed ? 0.65 : 1 },
            ]}
            accessibilityLabel="Next track"
          >
            <Ionicons
              name="play-skip-forward"
              size={20}
              color={colors.onSurface}
            />
          </Pressable>

          <Pressable
            onPress={(e) => {
              e.stopPropagation?.();
              onClose();
            }}
            hitSlop={8}
            style={({ pressed }) => [
              styles.iconBtn,
              { opacity: pressed ? 0.65 : 1 },
            ]}
            accessibilityLabel="Stop and close player"
          >
            <Ionicons
              name="close"
              size={20}
              color={colors.onSurfaceVariant}
            />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  container: {
    height: LAYOUT.miniPlayerHeight,
    marginHorizontal: SPACING.sm,
    marginBottom: SPACING.xs,
    borderRadius: RADIUS.xl,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  progressTrack: {
    height: 2.5,
    width: '100%',
  },
  progressFill: {
    height: '100%',
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    gap: SPACING.sm,
  },
  meta: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
