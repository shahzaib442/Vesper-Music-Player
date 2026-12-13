import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { usePlayer } from '../context/MusicPlayerContext';
import { getGreeting } from '../utils/format';
import { groupByAlbum } from '../utils/library';
import { LAYOUT, RADIUS, SPACING, TYPOGRAPHY } from '../theme/tokens';
import { Artwork } from '../components/Artwork';
import { EmptyState } from '../components/EmptyState';
import { TrackRow } from '../components/TrackRow';

export function HomeScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();
  const {
    tracks,
    recentlyPlayed,
    favoriteIds,
    playlists,
    currentTrack,
    isPlaying,
    isScanning,
    scanError,
    lastScanAt,
    permissionStatus,
    playTrack,
    playTracks,
    isFavorite,
    openSongActions,
    rescanLibrary,
    requestPermissionAndScan,
    openDeviceSettings,
    importAudioFiles,
  } = usePlayer();

  const greeting = getGreeting();

  const recentAlbums = useMemo(() => groupByAlbum(recentlyPlayed.length ? recentlyPlayed : tracks).slice(0, 8), [recentlyPlayed, tracks]);

  const recentlyAdded = useMemo(
    () => [...tracks].sort((a, b) => b.dateAdded - a.dateAdded).slice(0, 6),
    [tracks]
  );

  const favoriteTracks = useMemo(
    () => tracks.filter((t) => favoriteIds.includes(t.id)),
    [tracks, favoriteIds]
  );

  const handleScanOrGrant = async () => {
    if (permissionStatus === 'granted') {
      await rescanLibrary();
      return;
    }

    const result = await requestPermissionAndScan();
    if (result !== 'granted') {
      Alert.alert(
        'Audio permission unavailable',
        'Android did not grant audio library access. In Expo Go, READ_MEDIA_AUDIO may be restricted—enable "Music and audio" in App Settings, use a dev build, or tap "Import files" to pick songs directly.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open settings', onPress: openDeviceSettings },
          { text: 'Import files', onPress: () => { importAudioFiles(); } },
        ]
      );
    }
  };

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
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={[TYPOGRAPHY.monoSm, { color: colors.secondary }]}>
              LOCAL LIBRARY • {tracks.length} {tracks.length === 1 ? 'TRACK' : 'TRACKS'}
            </Text>
            <Text style={[TYPOGRAPHY.headlineLg, { color: colors.onSurface }]}>
              {greeting}
            </Text>
          </View>

          <Pressable
            onPress={() => navigation.navigate('LibraryTab', { screen: 'AllSongs' })}
            style={({ pressed }) => [
              styles.iconCircle,
              {
                backgroundColor: colors.surfaceContainerHigh,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
            accessibilityLabel="Search songs"
          >
            <Ionicons name="search" size={20} color={colors.onSurface} />
          </Pressable>
        </View>

        {/* Quick access grid */}
        <View style={styles.quickGrid}>
          <Pressable
            onPress={() => navigation.navigate('FavoritesTab')}
            style={({ pressed }) => [
              styles.quickCard,
              {
                backgroundColor: colors.surfaceContainer,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <View
              style={[
                styles.quickIcon,
                { backgroundColor: colors.primaryContainer + '33' },
              ]}
            >
              <Ionicons name="heart" size={18} color={colors.primary} />
            </View>
            <View style={styles.quickMeta}>
              <Text numberOfLines={1} style={[TYPOGRAPHY.labelLg, { color: colors.onSurface }]}>
                Favorites
              </Text>
              <Text style={[TYPOGRAPHY.bodySm, { color: colors.onSurfaceVariant }]}>
                {favoriteTracks.length} tracks
              </Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('LibraryTab', { screen: 'AllSongs' })}
            style={({ pressed }) => [
              styles.quickCard,
              {
                backgroundColor: colors.surfaceContainer,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <View
              style={[
                styles.quickIcon,
                { backgroundColor: colors.secondary + '22' },
              ]}
            >
              <Ionicons name="musical-notes" size={18} color={colors.secondary} />
            </View>
            <View style={styles.quickMeta}>
              <Text numberOfLines={1} style={[TYPOGRAPHY.labelLg, { color: colors.onSurface }]}>
                All songs
              </Text>
              <Text style={[TYPOGRAPHY.bodySm, { color: colors.onSurfaceVariant }]}>
                {tracks.length} tracks
              </Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('PlaylistsTab')}
            style={({ pressed }) => [
              styles.quickCard,
              {
                backgroundColor: colors.surfaceContainer,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <View
              style={[
                styles.quickIcon,
                { backgroundColor: colors.surfaceContainerHighest },
              ]}
            >
              <Ionicons name="list" size={18} color={colors.onSurface} />
            </View>
            <View style={styles.quickMeta}>
              <Text numberOfLines={1} style={[TYPOGRAPHY.labelLg, { color: colors.onSurface }]}>
                Playlists
              </Text>
              <Text style={[TYPOGRAPHY.bodySm, { color: colors.onSurfaceVariant }]}>
                {playlists.length} saved
              </Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => playTracks(tracks, true)}
            disabled={tracks.length === 0}
            style={({ pressed }) => [
              styles.quickCard,
              {
                backgroundColor: colors.surfaceContainer,
                opacity: tracks.length === 0 ? 0.55 : pressed ? 0.85 : 1,
              },
            ]}
          >
            <View
              style={[
                styles.quickIcon,
                { backgroundColor: colors.primaryContainer },
              ]}
            >
              <Ionicons
                name="shuffle"
                size={18}
                color={colors.onPrimaryContainer}
              />
            </View>
            <View style={styles.quickMeta}>
              <Text numberOfLines={1} style={[TYPOGRAPHY.labelLg, { color: colors.onSurface }]}>
                Shuffle all
              </Text>
              <Text style={[TYPOGRAPHY.bodySm, { color: colors.onSurfaceVariant }]}>
                Instant mix
              </Text>
            </View>
          </Pressable>
        </View>

        {isScanning && (
          <View
            style={[
              styles.scanBanner,
              { backgroundColor: colors.surfaceContainer },
            ]}
          >
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={[TYPOGRAPHY.bodyMd, { color: colors.onSurface }]}>
              Scanning device for local audio files…
            </Text>
          </View>
        )}

        {/* Empty state */}
        {tracks.length === 0 && !isScanning && (
          <View style={styles.section}>
            <EmptyState
              icon="disc-outline"
              title="Your music library is waiting"
              description={
                scanError
                  ? `Scan failed: ${scanError}`
                  : lastScanAt && permissionStatus === 'granted'
                    ? 'Scan finished — 0 audio files were found in device MediaStore. Try "Import audio files" to pick songs directly from your folders or Downloads.'
                    : 'Scan your device to discover your favorite tracks, albums, and lossless recordings, or import audio files directly.'
              }
              primaryLabel={
                permissionStatus === 'granted'
                  ? 'Scan device library'
                  : 'Grant media access'
              }
              onPrimaryPress={handleScanOrGrant}
              secondaryLabel="Import audio files"
              onSecondaryPress={importAudioFiles}
            />
          </View>
        )}

        {/* Recently Played */}
        {recentlyPlayed.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[TYPOGRAPHY.headlineMd, { color: colors.onSurface }]}>
                Recently played
              </Text>
              <Pressable
                onPress={() =>
                  navigation.navigate('LibraryTab', { screen: 'AllSongs' })
                }
              >
                <Text style={[TYPOGRAPHY.labelMd, { color: colors.primary }]}>
                  See all
                </Text>
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            >
              {recentlyPlayed.slice(0, 10).map((track) => (
                <Pressable
                  key={track.id}
                  onPress={() => playTrack(track, recentlyPlayed)}
                  onLongPress={() => openSongActions(track)}
                  style={({ pressed }) => [
                    styles.albumCard,
                    {
                      backgroundColor: colors.surfaceContainer,
                      opacity: pressed ? 0.88 : 1,
                    },
                  ]}
                >
                  <Artwork
                    uri={track.artworkUri}
                    seed={track.artworkSeed}
                    size={132}
                    borderRadius={RADIUS.lg}
                  />
                  <Text
                    numberOfLines={1}
                    style={[
                      TYPOGRAPHY.titleMd,
                      { color: colors.onSurface, fontSize: 14, marginTop: 6 },
                    ]}
                  >
                    {track.title}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[
                      TYPOGRAPHY.bodySm,
                      { color: colors.onSurfaceVariant },
                    ]}
                  >
                    {track.artist}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Recently played albums */}
        {recentAlbums.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[TYPOGRAPHY.headlineMd, { color: colors.onSurface }]}>
                Albums
              </Text>
              <Pressable
                onPress={() =>
                  navigation.navigate('LibraryTab', {
                    screen: 'LibraryHome',
                    params: { category: 'albums' },
                  })
                }
              >
                <Text style={[TYPOGRAPHY.labelMd, { color: colors.primary }]}>
                  Browse
                </Text>
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            >
              {recentAlbums.map((album) => (
                <Pressable
                  key={album.id}
                  onPress={() => playTracks(album.tracks)}
                  style={({ pressed }) => [
                    styles.albumCard,
                    {
                      backgroundColor: colors.surfaceContainerLow,
                      opacity: pressed ? 0.88 : 1,
                    },
                  ]}
                >
                  <Artwork
                    uri={album.artworkUri}
                    seed={album.artworkSeed}
                    size={132}
                    borderRadius={RADIUS.lg}
                    iconName="disc-outline"
                  />
                  <Text
                    numberOfLines={1}
                    style={[
                      TYPOGRAPHY.titleMd,
                      { color: colors.onSurface, fontSize: 14, marginTop: 6 },
                    ]}
                  >
                    {album.name}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[
                      TYPOGRAPHY.bodySm,
                      { color: colors.onSurfaceVariant },
                    ]}
                  >
                    {album.artist} • {album.trackCount}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Recently Added */}
        {recentlyAdded.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[TYPOGRAPHY.headlineMd, { color: colors.onSurface }]}>
                Recently added
              </Text>
              <Pressable onPress={rescanLibrary}>
                <Ionicons name="refresh" size={18} color={colors.primary} />
              </Pressable>
            </View>

            <View style={styles.trackList}>
              {recentlyAdded.map((track) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  isCurrent={currentTrack?.id === track.id}
                  isPlaying={isPlaying && currentTrack?.id === track.id}
                  isFavorite={isFavorite(track.id)}
                  onPress={() => playTrack(track, recentlyAdded)}
                  onMorePress={() => openSongActions(track)}
                />
              ))}
            </View>
          </View>
        )}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  headerText: {
    gap: 2,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  quickCard: {
    width: '48%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm,
    borderRadius: RADIUS.lg,
    gap: SPACING.sm,
  },
  quickIcon: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickMeta: {
    flex: 1,
    minWidth: 0,
  },
  scanBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginTop: SPACING.md,
  },
  section: {
    marginTop: SPACING.section,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  horizontalList: {
    gap: SPACING.sm,
  },
  albumCard: {
    width: 148,
    padding: SPACING.xs,
    borderRadius: RADIUS.xl,
  },
  trackList: {
    gap: 4,
  },
});
