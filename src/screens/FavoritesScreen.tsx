import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { SortField } from '../types/music';
import { useTheme } from '../theme/ThemeContext';
import { usePlayer } from '../context/MusicPlayerContext';
import { filterTracksByQuery, sortTracks } from '../utils/library';
import { LAYOUT, RADIUS, SPACING, TYPOGRAPHY } from '../theme/tokens';
import { EmptyState } from '../components/EmptyState';
import { TrackRow } from '../components/TrackRow';

const FAV_SORTS: { key: SortField; label: string }[] = [
  { key: 'dateAdded', label: 'Recent' },
  { key: 'title', label: 'Title' },
  { key: 'artist', label: 'Artist' },
  { key: 'duration', label: 'Duration' },
];

export function FavoritesScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();
  const {
    tracks,
    favoriteIds,
    currentTrack,
    isPlaying,
    playTrack,
    playTracks,
    toggleFavorite,
    openSongActions,
  } = usePlayer();

  const [query, setQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('dateAdded');

  const favorites = useMemo(() => {
    const base = tracks.filter((t) => favoriteIds.includes(t.id));
    return sortTracks(
      filterTracksByQuery(base, query),
      sortField,
      sortField === 'dateAdded' ? 'desc' : 'asc'
    );
  }, [tracks, favoriteIds, query, sortField]);

  const totalFavoriteCount = useMemo(
    () => tracks.filter((t) => favoriteIds.includes(t.id)).length,
    [tracks, favoriteIds]
  );

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: colors.background }]}
    >
      <View style={styles.header}>
        <Text style={[TYPOGRAPHY.headlineLg, { color: colors.onSurface }]}>
          Favorites
        </Text>
        <Text style={[TYPOGRAPHY.bodySm, { color: colors.onSurfaceVariant }]}>
          {totalFavoriteCount} favorite {totalFavoriteCount === 1 ? 'song' : 'songs'}
        </Text>

        {totalFavoriteCount > 0 && (
          <View style={styles.actions}>
            <Pressable
              onPress={() => playTracks(favorites, false)}
              style={[
                styles.primaryBtn,
                { backgroundColor: colors.primaryContainer },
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
              onPress={() => playTracks(favorites, true)}
              style={[
                styles.secondaryBtn,
                { backgroundColor: colors.surfaceContainerHigh },
              ]}
            >
              <Ionicons name="shuffle" size={16} color={colors.onSurface} />
              <Text style={[TYPOGRAPHY.labelLg, { color: colors.onSurface }]}>
                Shuffle
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      {totalFavoriteCount > 0 && (
        <>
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
              placeholder="Search favorites…"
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

          <View style={styles.sortRow}>
            {FAV_SORTS.map((opt) => {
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
                        : colors.surfaceContainer,
                    },
                  ]}
                >
                  <Text
                    style={[
                      TYPOGRAPHY.labelSm,
                      {
                        color: active
                          ? colors.primary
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
        </>
      )}

      <FlatList
        data={favorites}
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
            isFavorite
            onPress={() => playTrack(item, favorites)}
            trailing={
              <View style={styles.rowActions}>
                <Pressable onPress={() => toggleFavorite(item.id)} hitSlop={8}>
                  <Ionicons name="heart" size={18} color={colors.primary} />
                </Pressable>
                <Pressable onPress={() => openSongActions(item)} hitSlop={8}>
                  <Ionicons
                    name="ellipsis-vertical"
                    size={18}
                    color={colors.onSurfaceVariant}
                  />
                </Pressable>
              </View>
            }
          />
        )}
        ListEmptyComponent={
          <View style={{ marginTop: SPACING.md }}>
            {totalFavoriteCount === 0 ? (
              <EmptyState
                icon="heart-outline"
                title="Your favorite songs will appear here"
                description="Tap the heart icon on any track to save it for instant offline access."
                primaryLabel="Browse all songs"
                onPrimaryPress={() =>
                  navigation.navigate('LibraryTab', { screen: 'AllSongs' })
                }
              />
            ) : (
              <EmptyState
                icon="search-outline"
                title="No matching favorites"
                description="Try a different search keyword."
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
    paddingHorizontal: SPACING.pageMargin,
    paddingTop: SPACING.sm,
    marginBottom: SPACING.md,
    gap: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADIUS.full,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xs + 2,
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
  sortRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.pageMargin,
    marginBottom: SPACING.sm,
  },
  sortChip: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  listContent: {
    paddingHorizontal: SPACING.pageMargin,
    gap: 4,
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
});
