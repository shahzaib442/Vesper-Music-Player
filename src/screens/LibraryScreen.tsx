import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LibraryCategory, SortField } from '../types/music';
import { useTheme } from '../theme/ThemeContext';
import { usePlayer } from '../context/MusicPlayerContext';
import { formatBytes } from '../utils/format';
import {
  filterTracksByQuery,
  groupByAlbum,
  groupByArtist,
  groupByFolder,
  groupByGenre,
  sortTracks,
} from '../utils/library';
import { LAYOUT, RADIUS, SPACING, TYPOGRAPHY } from '../theme/tokens';
import { Artwork } from '../components/Artwork';
import { EmptyState } from '../components/EmptyState';
import { TrackRow } from '../components/TrackRow';

const CATEGORIES: { key: LibraryCategory; label: string }[] = [
  { key: 'songs', label: 'Songs' },
  { key: 'albums', label: 'Albums' },
  { key: 'artists', label: 'Artists' },
  { key: 'folders', label: 'Folders' },
  { key: 'genres', label: 'Genres' },
];

const SORT_OPTIONS: { key: SortField; label: string }[] = [
  { key: 'dateAdded', label: 'Recently added' },
  { key: 'title', label: 'Alphabetical' },
  { key: 'duration', label: 'Duration' },
  { key: 'artist', label: 'Artist' },
];

export function LibraryScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();
  const {
    tracks,
    currentTrack,
    isPlaying,
    isFavorite,
    playTrack,
    playTracks,
    openSongActions,
    rescanLibrary,
    importAudioFiles,
  } = usePlayer();

  const [category, setCategory] = useState<LibraryCategory>('songs');
  const [query, setQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('dateAdded');
  const [isGrid, setIsGrid] = useState(false);

  const filtered = useMemo(
    () =>
      sortTracks(
        filterTracksByQuery(tracks, query),
        sortField,
        sortField === 'dateAdded' ? 'desc' : 'asc'
      ),
    [tracks, query, sortField]
  );

  const albums = useMemo(() => groupByAlbum(filtered), [filtered]);
  const artists = useMemo(() => groupByArtist(filtered), [filtered]);
  const folders = useMemo(() => groupByFolder(filtered), [filtered]);
  const genres = useMemo(() => groupByGenre(filtered), [filtered]);

  const listHeader = (
    <View>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[TYPOGRAPHY.headlineLg, { color: colors.onSurface }]}>
            Library
          </Text>
          <Text style={[TYPOGRAPHY.bodySm, { color: colors.onSurfaceVariant }]}>
            {tracks.length} tracks • {albums.length} albums • {artists.length} artists
          </Text>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            onPress={() => setIsGrid((v) => !v)}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.surfaceContainerHigh },
            ]}
            accessibilityLabel="Toggle grid or list view"
          >
            <Ionicons
              name={isGrid ? 'list' : 'grid-outline'}
              size={18}
              color={colors.onSurface}
            />
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('AllSongs')}
            style={[
              styles.allSongsBtn,
              { backgroundColor: colors.surfaceContainerHigh },
            ]}
          >
            <Text style={[TYPOGRAPHY.labelMd, { color: colors.primary }]}>
              All songs
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Search */}
      <View
        style={[
          styles.searchWrap,
          { backgroundColor: colors.surfaceContainerLow },
        ]}
      >
        <Ionicons name="search" size={18} color={colors.outline} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search songs, albums, artists, folders…"
          placeholderTextColor={colors.outline}
          style={[
            TYPOGRAPHY.bodyMd,
            styles.searchInput,
            { color: colors.onSurface },
          ]}
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery('')} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={colors.outline} />
          </Pressable>
        )}
      </View>

      {/* Category pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {CATEGORIES.map((cat) => {
          const active = category === cat.key;
          return (
            <Pressable
              key={cat.key}
              onPress={() => setCategory(cat.key)}
              style={[
                styles.chip,
                {
                  backgroundColor: active
                    ? colors.primaryContainer
                    : colors.surfaceContainer,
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
                {cat.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Sort chips */}
      {category === 'songs' && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sortRow}
        >
          {SORT_OPTIONS.map((opt) => {
            const active = sortField === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => setSortField(opt.key)}
                style={[
                  styles.sortChip,
                  {
                    backgroundColor: active
                      ? colors.surfaceContainerHighest
                      : 'transparent',
                    borderColor: colors.outlineVariant + '66',
                  },
                ]}
              >
                <Text
                  style={[
                    TYPOGRAPHY.labelSm,
                    {
                      color: active ? colors.primary : colors.onSurfaceVariant,
                    },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </View>
  );

  const emptyComponent =
    tracks.length === 0 ? (
      <EmptyState
        icon="library-outline"
        title="No local tracks found"
        description="Scan your device library or import audio files to browse songs, albums, artists, and folders."
        primaryLabel="Scan device"
        onPrimaryPress={rescanLibrary}
        secondaryLabel="Import files"
        onSecondaryPress={importAudioFiles}
      />
    ) : (
      <EmptyState
        icon="search-outline"
        title="No matching songs found"
        description="Try another title, artist, album, or folder keyword."
        compact
      />
    );

  // Virtualized FlatList for Songs (list mode) for instant 60fps rendering even with 300+ songs
  if (category === 'songs' && !isGrid) {
    return (
      <SafeAreaView
        edges={['top']}
        style={[styles.safe, { backgroundColor: colors.background }]}
      >
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={emptyComponent}
          initialNumToRender={12}
          maxToRenderPerBatch={12}
          windowSize={5}
          removeClippedSubviews
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: LAYOUT.bottomClearance + 20 },
          ]}
          renderItem={({ item }) => (
            <View style={{ marginBottom: 4 }}>
              <TrackRow
                track={item}
                isCurrent={currentTrack?.id === item.id}
                isPlaying={isPlaying && currentTrack?.id === item.id}
                isFavorite={isFavorite(item.id)}
                onPress={() => playTrack(item, filtered)}
                onMorePress={() => openSongActions(item)}
              />
            </View>
          )}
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
        {listHeader}

        {tracks.length === 0 || filtered.length === 0 ? (
          emptyComponent
        ) : (
          <View style={styles.content}>
            {category === 'songs' && isGrid && (
              <View style={styles.grid}>
                {filtered.map((track) => (
                  <Pressable
                    key={track.id}
                    onPress={() => playTrack(track, filtered)}
                    onLongPress={() => openSongActions(track)}
                    style={[
                      styles.gridCard,
                      { backgroundColor: colors.surfaceContainer },
                    ]}
                  >
                    <Artwork
                      uri={track.artworkUri}
                      seed={track.artworkSeed}
                      size={140}
                      borderRadius={RADIUS.md}
                      style={{ width: '100%', aspectRatio: 1, height: undefined }}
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
              </View>
            )}

            {category === 'albums' && (
              <View style={styles.grid}>
                {albums.map((album) => (
                  <Pressable
                    key={album.id}
                    onPress={() => playTracks(album.tracks)}
                    style={[
                      styles.gridCard,
                      { backgroundColor: colors.surfaceContainer },
                    ]}
                  >
                    <Artwork
                      uri={album.artworkUri}
                      seed={album.artworkSeed}
                      size={140}
                      borderRadius={RADIUS.md}
                      iconName="disc-outline"
                      style={{ width: '100%', aspectRatio: 1, height: undefined }}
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
                      {album.artist} • {album.trackCount} tracks
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}

            {category === 'artists' && (
              <View style={styles.list}>
                {artists.map((artist) => (
                  <Pressable
                    key={artist.id}
                    onPress={() => playTracks(artist.tracks)}
                    style={[
                      styles.entityRow,
                      { backgroundColor: colors.surfaceContainerLow },
                    ]}
                  >
                    <Artwork
                      uri={artist.artworkUri}
                      seed={artist.artworkSeed}
                      size={48}
                      borderRadius={RADIUS.full}
                      iconName="person-outline"
                    />
                    <View style={{ flex: 1 }}>
                      <Text
                        numberOfLines={1}
                        style={[TYPOGRAPHY.titleMd, { color: colors.onSurface }]}
                      >
                        {artist.name}
                      </Text>
                      <Text
                        style={[
                          TYPOGRAPHY.bodySm,
                          { color: colors.onSurfaceVariant },
                        ]}
                      >
                        {artist.albumCount} albums • {artist.trackCount} tracks
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.outline}
                    />
                  </Pressable>
                ))}
              </View>
            )}

            {category === 'folders' && (
              <View style={styles.list}>
                {folders.map((folder) => (
                  <Pressable
                    key={folder.id}
                    onPress={() => playTracks(folder.tracks)}
                    style={[
                      styles.entityRow,
                      { backgroundColor: colors.surfaceContainerLow },
                    ]}
                  >
                    <View
                      style={[
                        styles.folderIcon,
                        { backgroundColor: colors.surfaceContainerHigh },
                      ]}
                    >
                      <Ionicons
                        name="folder-outline"
                        size={22}
                        color={colors.secondary}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        numberOfLines={1}
                        style={[TYPOGRAPHY.titleMd, { color: colors.onSurface }]}
                      >
                        {folder.path}
                      </Text>
                      <Text
                        style={[
                          TYPOGRAPHY.bodySm,
                          { color: colors.onSurfaceVariant },
                        ]}
                      >
                        {folder.trackCount} tracks • {formatBytes(folder.totalSize)}
                      </Text>
                    </View>
                    <Ionicons
                      name="play-circle-outline"
                      size={22}
                      color={colors.primary}
                    />
                  </Pressable>
                ))}
              </View>
            )}

            {category === 'genres' && (
              <View style={styles.grid}>
                {genres.map((genre) => (
                  <Pressable
                    key={genre.id}
                    onPress={() => playTracks(genre.tracks)}
                    style={[
                      styles.genreCard,
                      { backgroundColor: colors.surfaceContainer },
                    ]}
                  >
                    <Ionicons
                      name="musical-note"
                      size={22}
                      color={colors.secondary}
                    />
                    <Text
                      numberOfLines={1}
                      style={[TYPOGRAPHY.headlineSm, { color: colors.onSurface }]}
                    >
                      {genre.name}
                    </Text>
                    <Text
                      style={[
                        TYPOGRAPHY.bodySm,
                        { color: colors.onSurfaceVariant },
                      ]}
                    >
                      {genre.trackCount} tracks
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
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
    marginBottom: SPACING.md,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  allSongsBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    height: 44,
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  searchInput: {
    flex: 1,
    height: '100%',
  },
  chipsRow: {
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  chip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  sortRow: {
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  sortChip: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: StyleSheet.hairlineWidth,
  },
  content: {
    marginTop: SPACING.xs,
  },
  list: {
    gap: 6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  gridCard: {
    width: '48%',
    flexGrow: 1,
    padding: SPACING.xs,
    borderRadius: RADIUS.xl,
  },
  entityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm,
    borderRadius: RADIUS.xl,
    gap: SPACING.sm,
  },
  folderIcon: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  genreCard: {
    width: '48%',
    flexGrow: 1,
    padding: SPACING.md,
    borderRadius: RADIUS.xl,
    gap: 6,
  },
});
