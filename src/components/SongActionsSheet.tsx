import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Playlist, Track } from '../types/music';
import { useTheme } from '../theme/ThemeContext';
import { formatBytes, formatDuration } from '../utils/format';
import { RADIUS, SPACING, TYPOGRAPHY } from '../theme/tokens';
import { Artwork } from './Artwork';

type SheetMode = 'actions' | 'playlists' | 'details';

interface SongActionsSheetProps {
  visible: boolean;
  track: Track | null;
  isFavorite: boolean;
  playlists: Playlist[];
  onClose: () => void;
  onPlay: (track: Track) => void;
  onPlayNext: (track: Track) => void;
  onAddToQueue: (track: Track) => void;
  onToggleFavorite: (trackId: string) => void;
  onAddToPlaylist: (playlistId: string, trackId: string) => void;
  onCreatePlaylistWithTrack: (track: Track) => void;
}

export function SongActionsSheet({
  visible,
  track,
  isFavorite,
  playlists,
  onClose,
  onPlay,
  onPlayNext,
  onAddToQueue,
  onToggleFavorite,
  onAddToPlaylist,
  onCreatePlaylistWithTrack,
}: SongActionsSheetProps) {
  const { colors } = useTheme();
  const [mode, setMode] = useState<SheetMode>('actions');

  const handleClose = () => {
    setMode('actions');
    onClose();
  };

  if (!track) return null;

  const actions: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    onPress: () => void;
    accent?: boolean;
  }[] = [
    {
      icon: 'play',
      label: 'Play now',
      onPress: () => {
        onPlay(track);
        handleClose();
      },
      accent: true,
    },
    {
      icon: 'play-forward-circle-outline',
      label: 'Play next',
      onPress: () => {
        onPlayNext(track);
        handleClose();
      },
    },
    {
      icon: 'list-outline',
      label: 'Add to queue',
      onPress: () => {
        onAddToQueue(track);
        handleClose();
      },
    },
    {
      icon: isFavorite ? 'heart' : 'heart-outline',
      label: isFavorite ? 'Remove from favorites' : 'Add to favorites',
      onPress: () => {
        onToggleFavorite(track.id);
        handleClose();
      },
    },
    {
      icon: 'add-circle-outline',
      label: 'Add to playlist',
      onPress: () => setMode('playlists'),
    },
    {
      icon: 'information-circle-outline',
      label: 'View song details',
      onPress: () => setMode('details'),
    },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <Pressable
        style={[styles.backdrop, { backgroundColor: colors.scrim }]}
        onPress={handleClose}
      >
        <Pressable
          style={[
            styles.sheet,
            { backgroundColor: colors.surfaceContainerHigh },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <View
            style={[
              styles.handle,
              { backgroundColor: colors.outlineVariant },
            ]}
          />

          {/* Header */}
          <View style={styles.header}>
            <Artwork
              uri={track.artworkUri}
              seed={track.artworkSeed}
              size={52}
              borderRadius={RADIUS.md}
            />
            <View style={styles.headerMeta}>
              <Text
                numberOfLines={1}
                style={[TYPOGRAPHY.titleMd, { color: colors.onSurface }]}
              >
                {track.title}
              </Text>
              <Text
                numberOfLines={1}
                style={[TYPOGRAPHY.bodySm, { color: colors.onSurfaceVariant }]}
              >
                {track.artist} • {track.album}
              </Text>
            </View>
            {mode !== 'actions' ? (
              <Pressable
                onPress={() => setMode('actions')}
                style={[
                  styles.closeBtn,
                  { backgroundColor: colors.surfaceContainerHighest },
                ]}
              >
                <Ionicons
                  name="arrow-back"
                  size={18}
                  color={colors.onSurface}
                />
              </Pressable>
            ) : (
              <Pressable
                onPress={handleClose}
                style={[
                  styles.closeBtn,
                  { backgroundColor: colors.surfaceContainerHighest },
                ]}
              >
                <Ionicons name="close" size={18} color={colors.onSurface} />
              </Pressable>
            )}
          </View>

          <View
            style={[
              styles.divider,
              { backgroundColor: colors.outlineVariant + '40' },
            ]}
          />

          {mode === 'actions' && (
            <View style={styles.list}>
              {actions.map((item) => (
                <Pressable
                  key={item.label}
                  onPress={item.onPress}
                  style={({ pressed }) => [
                    styles.actionRow,
                    {
                      backgroundColor: pressed
                        ? colors.surfaceContainerHighest
                        : 'transparent',
                    },
                  ]}
                >
                  <Ionicons
                    name={item.icon}
                    size={21}
                    color={item.accent ? colors.primary : colors.onSurface}
                  />
                  <Text
                    style={[
                      TYPOGRAPHY.bodyLg,
                      {
                        color: item.accent ? colors.primary : colors.onSurface,
                        fontSize: 15,
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}

          {mode === 'playlists' && (
            <ScrollView style={styles.scrollList}>
              <Pressable
                onPress={() => {
                  handleClose();
                  onCreatePlaylistWithTrack(track);
                }}
                style={({ pressed }) => [
                  styles.actionRow,
                  {
                    backgroundColor: pressed
                      ? colors.surfaceContainerHighest
                      : colors.surfaceContainer,
                    marginBottom: SPACING.xs,
                  },
                ]}
              >
                <Ionicons name="add" size={22} color={colors.primary} />
                <Text style={[TYPOGRAPHY.labelLg, { color: colors.primary }]}>
                  Create new playlist
                </Text>
              </Pressable>

              {playlists.length === 0 ? (
                <Text
                  style={[
                    TYPOGRAPHY.bodyMd,
                    {
                      color: colors.onSurfaceVariant,
                      textAlign: 'center',
                      paddingVertical: SPACING.lg,
                    },
                  ]}
                >
                  No playlists yet. Create one above.
                </Text>
              ) : (
                playlists.map((pl) => {
                  const included = pl.trackIds.includes(track.id);
                  return (
                    <Pressable
                      key={pl.id}
                      onPress={() => {
                        onAddToPlaylist(pl.id, track.id);
                        handleClose();
                      }}
                      style={({ pressed }) => [
                        styles.actionRow,
                        {
                          backgroundColor: pressed
                            ? colors.surfaceContainerHighest
                            : 'transparent',
                        },
                      ]}
                    >
                      <Ionicons
                        name={included ? 'checkmark-circle' : 'musical-notes-outline'}
                        size={20}
                        color={included ? colors.success : colors.onSurfaceVariant}
                      />
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[TYPOGRAPHY.bodyMd, { color: colors.onSurface }]}
                        >
                          {pl.name}
                        </Text>
                        <Text
                          style={[
                            TYPOGRAPHY.bodySm,
                            { color: colors.onSurfaceVariant },
                          ]}
                        >
                          {pl.trackIds.length} tracks
                        </Text>
                      </View>
                    </Pressable>
                  );
                })
              )}
            </ScrollView>
          )}

          {mode === 'details' && (
            <View style={styles.detailsGrid}>
              {[
                { label: 'Title', value: track.title },
                { label: 'Artist', value: track.artist },
                { label: 'Album', value: track.album },
                { label: 'Genre', value: track.genre || 'Unclassified' },
                { label: 'Format', value: track.qualityLabel },
                { label: 'Duration', value: formatDuration(track.duration) },
                { label: 'File size', value: formatBytes(track.fileSize) },
                { label: 'Folder', value: track.folder },
              ].map((row) => (
                <View key={row.label} style={styles.detailRow}>
                  <Text
                    style={[
                      TYPOGRAPHY.labelMd,
                      { color: colors.onSurfaceVariant },
                    ]}
                  >
                    {row.label}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[
                      TYPOGRAPHY.bodyMd,
                      styles.detailVal,
                      { color: colors.onSurface },
                    ]}
                  >
                    {row.value}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingHorizontal: SPACING.pageMargin,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xl,
    maxHeight: '80%',
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: RADIUS.full,
    alignSelf: 'center',
    marginBottom: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  headerMeta: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: SPACING.md,
  },
  list: {
    gap: 2,
  },
  scrollList: {
    maxHeight: 280,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.lg,
  },
  detailsGrid: {
    gap: SPACING.sm,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.md,
  },
  detailVal: {
    flexShrink: 1,
    textAlign: 'right',
  },
});
