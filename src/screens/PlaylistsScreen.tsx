import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Playlist, Track } from '../types/music';
import { useTheme } from '../theme/ThemeContext';
import { usePlayer } from '../context/MusicPlayerContext';
import { hashString } from '../utils/format';
import { LAYOUT, RADIUS, SPACING, TYPOGRAPHY } from '../theme/tokens';
import { Artwork } from '../components/Artwork';
import { EmptyState } from '../components/EmptyState';
import { PlaylistModal } from '../components/PlaylistModal';
import { TrackRow } from '../components/TrackRow';

export function PlaylistsScreen() {
  const { colors } = useTheme();
  const {
    playlists,
    tracks,
    currentTrack,
    isPlaying,
    isFavorite,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    removeTrackFromPlaylist,
    movePlaylistTrack,
    playTrack,
    playTracks,
  } = usePlayer();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createVisible, setCreateVisible] = useState(false);
  const [renaming, setRenaming] = useState<Playlist | null>(null);

  const trackMap = useMemo(() => {
    const map = new Map<string, Track>();
    tracks.forEach((t) => map.set(t.id, t));
    return map;
  }, [tracks]);

  const selectedPlaylist = useMemo(
    () => playlists.find((p) => p.id === selectedId) ?? null,
    [playlists, selectedId]
  );

  const confirmDelete = (pl: Playlist) => {
    Alert.alert(
      'Delete playlist?',
      `"${pl.name}" will be removed. Your audio files stay on your device.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            if (selectedId === pl.id) setSelectedId(null);
            deletePlaylist(pl.id);
          },
        },
      ]
    );
  };

  if (selectedPlaylist) {
    const plTracks = selectedPlaylist.trackIds
      .map((id) => trackMap.get(id))
      .filter((t): t is Track => Boolean(t));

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
          <View style={styles.detailHeader}>
            <Pressable
              onPress={() => setSelectedId(null)}
              style={[
                styles.iconCircle,
                { backgroundColor: colors.surfaceContainerHigh },
              ]}
            >
              <Ionicons name="arrow-back" size={20} color={colors.onSurface} />
            </Pressable>
            <View style={{ flexDirection: 'row', gap: SPACING.xs }}>
              <Pressable
                onPress={() => setRenaming(selectedPlaylist)}
                style={[
                  styles.iconCircle,
                  { backgroundColor: colors.surfaceContainerHigh },
                ]}
              >
                <Ionicons name="create-outline" size={18} color={colors.onSurface} />
              </Pressable>
              <Pressable
                onPress={() => confirmDelete(selectedPlaylist)}
                style={[
                  styles.iconCircle,
                  { backgroundColor: colors.surfaceContainerHigh },
                ]}
              >
                <Ionicons name="trash-outline" size={18} color={colors.error} />
              </Pressable>
            </View>
          </View>

          <View style={styles.detailHero}>
            <Artwork
              uri={plTracks[0]?.artworkUri}
              seed={hashString(selectedPlaylist.name)}
              size={148}
              borderRadius={RADIUS.xxl}
              iconName="musical-notes"
            />
            <Text
              style={[
                TYPOGRAPHY.headlineLg,
                { color: colors.onSurface, marginTop: SPACING.md },
              ]}
            >
              {selectedPlaylist.name}
            </Text>
            <Text style={[TYPOGRAPHY.bodyMd, { color: colors.onSurfaceVariant }]}>
              {plTracks.length} {plTracks.length === 1 ? 'track' : 'tracks'}
            </Text>

            <View style={styles.heroActions}>
              <Pressable
                onPress={() => playTracks(plTracks, false)}
                disabled={plTracks.length === 0}
                style={[
                  styles.pillBtn,
                  {
                    backgroundColor: colors.primaryContainer,
                    opacity: plTracks.length === 0 ? 0.45 : 1,
                  },
                ]}
              >
                <Ionicons
                  name="play"
                  size={16}
                  color={colors.onPrimaryContainer}
                />
                <Text
                  style={[
                    TYPOGRAPHY.labelLg,
                    { color: colors.onPrimaryContainer },
                  ]}
                >
                  Play all
                </Text>
              </Pressable>

              <Pressable
                onPress={() => playTracks(plTracks, true)}
                disabled={plTracks.length === 0}
                style={[
                  styles.pillBtn,
                  {
                    backgroundColor: colors.surfaceContainerHigh,
                    opacity: plTracks.length === 0 ? 0.45 : 1,
                  },
                ]}
              >
                <Ionicons name="shuffle" size={16} color={colors.onSurface} />
                <Text style={[TYPOGRAPHY.labelLg, { color: colors.onSurface }]}>
                  Shuffle
                </Text>
              </Pressable>
            </View>
          </View>

          {plTracks.length === 0 ? (
            <EmptyState
              icon="musical-notes-outline"
              title="This playlist is empty"
              description="Open the options menu on any song in your library to add it here."
              compact
            />
          ) : (
            <View style={{ gap: 6 }}>
              {plTracks.map((track, idx) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  isCurrent={currentTrack?.id === track.id}
                  isPlaying={isPlaying && currentTrack?.id === track.id}
                  isFavorite={isFavorite(track.id)}
                  onPress={() => playTrack(track, plTracks)}
                  trailing={
                    <View style={styles.reorderActions}>
                      <Pressable
                        onPress={() =>
                          movePlaylistTrack(
                            selectedPlaylist.id,
                            idx,
                            Math.max(0, idx - 1)
                          )
                        }
                        disabled={idx === 0}
                        hitSlop={6}
                        style={{ opacity: idx === 0 ? 0.3 : 1 }}
                      >
                        <Ionicons
                          name="chevron-up"
                          size={18}
                          color={colors.onSurfaceVariant}
                        />
                      </Pressable>
                      <Pressable
                        onPress={() =>
                          removeTrackFromPlaylist(selectedPlaylist.id, track.id)
                        }
                        hitSlop={6}
                      >
                        <Ionicons
                          name="close"
                          size={18}
                          color={colors.error}
                        />
                      </Pressable>
                    </View>
                  }
                />
              ))}
            </View>
          )}
        </ScrollView>

        <PlaylistModal
          visible={Boolean(renaming)}
          title="Rename playlist"
          initialName={renaming?.name ?? ''}
          submitLabel="Save"
          onCancel={() => setRenaming(null)}
          onSubmit={(name) => {
            if (renaming) renamePlaylist(renaming.id, name);
            setRenaming(null);
          }}
        />
      </SafeAreaView>
    );
  }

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
        <View style={styles.header}>
          <View>
            <Text style={[TYPOGRAPHY.headlineLg, { color: colors.onSurface }]}>
              Playlists
            </Text>
            <Text style={[TYPOGRAPHY.bodySm, { color: colors.onSurfaceVariant }]}>
              {playlists.length} local {playlists.length === 1 ? 'playlist' : 'playlists'}
            </Text>
          </View>

          <Pressable
            onPress={() => setCreateVisible(true)}
            style={({ pressed }) => [
              styles.newBtn,
              {
                backgroundColor: colors.primaryContainer,
                opacity: pressed ? 0.88 : 1,
              },
            ]}
          >
            <Ionicons name="add" size={18} color={colors.onPrimaryContainer} />
            <Text
              style={[
                TYPOGRAPHY.labelMd,
                { color: colors.onPrimaryContainer },
              ]}
            >
              New playlist
            </Text>
          </Pressable>
        </View>

        {playlists.length === 0 ? (
          <EmptyState
            icon="albums-outline"
            title="Create your first playlist"
            description="Group your local tracks for commutes, studio sessions, or late-night listening."
            primaryLabel="Create playlist"
            onPrimaryPress={() => setCreateVisible(true)}
          />
        ) : (
          <View style={styles.list}>
            {playlists.map((pl) => {
              const plTracks = pl.trackIds
                .map((id) => trackMap.get(id))
                .filter((t): t is Track => Boolean(t));
              return (
                <Pressable
                  key={pl.id}
                  onPress={() => setSelectedId(pl.id)}
                  style={({ pressed }) => [
                    styles.card,
                    {
                      backgroundColor: colors.surfaceContainer,
                      opacity: pressed ? 0.88 : 1,
                    },
                  ]}
                >
                  <Artwork
                    uri={plTracks[0]?.artworkUri}
                    seed={hashString(pl.name)}
                    size={60}
                    borderRadius={RADIUS.lg}
                    iconName="musical-notes"
                  />
                  <View style={styles.cardMeta}>
                    <Text
                      numberOfLines={1}
                      style={[TYPOGRAPHY.titleMd, { color: colors.onSurface }]}
                    >
                      {pl.name}
                    </Text>
                    <Text
                      style={[
                        TYPOGRAPHY.bodySm,
                        { color: colors.onSurfaceVariant },
                      ]}
                    >
                      {plTracks.length} {plTracks.length === 1 ? 'track' : 'tracks'}
                    </Text>
                  </View>

                  <View style={styles.cardActions}>
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation?.();
                        if (plTracks.length > 0) playTracks(plTracks, false);
                      }}
                      style={[
                        styles.miniPlay,
                        {
                          backgroundColor: colors.surfaceContainerHigh,
                          opacity: plTracks.length === 0 ? 0.4 : 1,
                        },
                      ]}
                    >
                      <Ionicons
                        name="play"
                        size={16}
                        color={colors.primary}
                        style={{ marginLeft: 1 }}
                      />
                    </Pressable>
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation?.();
                        confirmDelete(pl);
                      }}
                      hitSlop={8}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={18}
                        color={colors.onSurfaceVariant}
                      />
                    </Pressable>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <PlaylistModal
        visible={createVisible}
        title="New playlist"
        submitLabel="Create"
        onCancel={() => setCreateVisible(false)}
        onSubmit={(name) => {
          createPlaylist(name);
          setCreateVisible(false);
        }}
      />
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  list: {
    gap: SPACING.sm,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm,
    borderRadius: RADIUS.xl,
    gap: SPACING.sm,
  },
  cardMeta: {
    flex: 1,
    gap: 2,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  miniPlay: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailHero: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
    gap: 4,
  },
  heroActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  pillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  reorderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
