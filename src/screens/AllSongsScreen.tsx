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
import { SortDirection, SortField } from '../types/music';
import { useTheme } from '../theme/ThemeContext';
import { usePlayer } from '../context/MusicPlayerContext';
import { filterTracksByQuery, sortTracks } from '../utils/library';
import { LAYOUT, RADIUS, SPACING, TYPOGRAPHY } from '../theme/tokens';
import { EmptyState } from '../components/EmptyState';
import { TrackRow } from '../components/TrackRow';

const SORT_FIELDS: { key: SortField; label: string }[] = [
  { key: 'title', label: 'Title' },
  { key: 'artist', label: 'Artist' },
  { key: 'album', label: 'Album' },
  { key: 'duration', label: 'Duration' },
  { key: 'dateAdded', label: 'Date added' },
];

export function AllSongsScreen() {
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
    importAudioFiles,
    rescanLibrary,
  } = usePlayer();

  const [query, setQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('title');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const results = useMemo(
    () =>
      sortTracks(filterTracksByQuery(tracks, query), sortField, sortDirection),
    [tracks, query, sortField, sortDirection]
  );

  const toggleDirection = () =>
    setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: colors.background }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={[
            styles.iconBtn,
            { backgroundColor: colors.surfaceContainerHigh },
          ]}
        >
          <Ionicons name="arrow-back" size={20} color={colors.onSurface} />
        </Pressable>

        <View style={{ flex: 1 }}>
          <Text style={[TYPOGRAPHY.headlineMd, { color: colors.onSurface }]}>
            All songs
          </Text>
          <Text style={[TYPOGRAPHY.bodySm, { color: colors.onSurfaceVariant }]}>
            {results.length} {results.length === 1 ? 'track' : 'tracks'} shown
          </Text>
        </View>

        <Pressable
          onPress={() => playTracks(results, true)}
          disabled={results.length === 0}
          style={({ pressed }) => [
            styles.shuffleBtn,
            {
              backgroundColor: colors.primaryContainer,
              opacity: results.length === 0 ? 0.45 : pressed ? 0.88 : 1,
            },
          ]}
        >
          <Ionicons
            name="shuffle"
            size={16}
            color={colors.onPrimaryContainer}
          />
          <Text
            style={[TYPOGRAPHY.labelMd, { color: colors.onPrimaryContainer }]}
          >
            Shuffle all
          </Text>
        </Pressable>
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
          placeholder="Search title, artist, or album…"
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

      {/* Sort bar */}
      <View style={styles.sortBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sortScroll}
        >
          {SORT_FIELDS.map((item) => {
            const active = sortField === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => setSortField(item.key)}
                style={[
                  styles.sortChip,
                  {
                    backgroundColor: active
                      ? colors.surfaceContainerHighest
                      : colors.surfaceContainer,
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
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Pressable
          onPress={toggleDirection}
          style={[
            styles.dirBtn,
            { backgroundColor: colors.surfaceContainerHigh },
          ]}
          accessibilityLabel="Toggle sort direction"
        >
          <Ionicons
            name={sortDirection === 'asc' ? 'arrow-up' : 'arrow-down'}
            size={15}
            color={colors.primary}
          />
          <Text style={[TYPOGRAPHY.monoSm, { color: colors.primary }]}>
            {sortDirection.toUpperCase()}
          </Text>
        </Pressable>
      </View>

      {/* Song list */}
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        initialNumToRender={14}
        maxToRenderPerBatch={12}
        windowSize={5}
        removeClippedSubviews
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: LAYOUT.bottomClearance + 20 },
        ]}
        renderItem={({ item }) => (
          <TrackRow
            track={item}
            isCurrent={currentTrack?.id === item.id}
            isPlaying={isPlaying && currentTrack?.id === item.id}
            isFavorite={isFavorite(item.id)}
            onPress={() => playTrack(item, results)}
            onMorePress={() => openSongActions(item)}
          />
        )}
        ListEmptyComponent={
          <View style={{ marginTop: SPACING.md }}>
            {tracks.length === 0 ? (
              <EmptyState
                icon="musical-notes-outline"
                title="Your music library is waiting"
                description="Scan your device or import local audio files to build your song list."
                primaryLabel="Scan device"
                onPrimaryPress={rescanLibrary}
                secondaryLabel="Import files"
                onSecondaryPress={importAudioFiles}
              />
            ) : (
              <EmptyState
                icon="search-outline"
                title="No matching songs found"
                description="Try another title, artist, or album keyword."
                compact
              />
            )}
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.pageMargin,
    paddingTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shuffleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.full,
    marginHorizontal: SPACING.pageMargin,
    paddingHorizontal: SPACING.md,
    height: 44,
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    height: '100%',
  },
  sortBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: SPACING.pageMargin,
    paddingRight: SPACING.pageMargin,
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  sortScroll: {
    gap: SPACING.xs,
    paddingRight: SPACING.xs,
  },
  sortChip: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  dirBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  listContent: {
    paddingHorizontal: SPACING.pageMargin,
    gap: 4,
  },
});
