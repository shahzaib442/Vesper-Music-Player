import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  BackHandler,
  Dimensions,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SleepTimerOption } from '../types/music';
import { useTheme } from '../theme/ThemeContext';
import { usePlaybackPosition, usePlayer } from '../context/MusicPlayerContext';
import { formatBytes, formatDuration, getArtworkGradient } from '../utils/format';
import { RADIUS, SPACING, TYPOGRAPHY } from '../theme/tokens';
import { Artwork } from '../components/Artwork';
import { ProgressBar } from '../components/ProgressBar';
import { WaveformVisualizer } from '../components/WaveformVisualizer';
import { TrackRow } from '../components/TrackRow';

type DetailTab = 'upNext' | 'lyrics' | 'info';

const SLEEP_OPTIONS: SleepTimerOption[] = [0, 5, 15, 30, 45, 60];
const SCREEN_HEIGHT = Dimensions.get('window').height;
const ART_SIZE = Math.min(Dimensions.get('window').width - 56, 332);

export function NowPlayingScreen() {
  const { colors, reduceMotion } = useTheme();
  const {
    isNowPlayingOpen,
    closeNowPlaying,
    openQueue,
    openSongActions,
    currentTrack,
    queue,
    queueIndex,
    isPlaying,
    isShuffle,
    repeatMode,
    playbackError,
    clearPlaybackError,
    sleepTimerMinutes,
    sleepTimerRemainingSec,
    setSleepTimer,
    togglePlayPause,
    playNext,
    playPrevious,
    playTrack,
    seekTo,
    toggleShuffle,
    cycleRepeatMode,
    isFavorite,
    toggleFavorite,
  } = usePlayer();

  const { position, duration } = usePlaybackPosition();
  const [activeTab, setActiveTab] = useState<DetailTab>('upNext');
  const [sleepModalOpen, setSleepModalOpen] = useState(false);

  const favScale = useRef(new Animated.Value(1)).current;
  const playScale = useRef(new Animated.Value(1)).current;
  const artScale = useRef(new Animated.Value(1)).current;
  const slideY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  useEffect(() => {
    if (!isNowPlayingOpen) {
      slideY.setValue(SCREEN_HEIGHT);
      return;
    }
    Animated.timing(slideY, {
      toValue: 0,
      duration: reduceMotion ? 0 : 190,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      closeNowPlaying();
      return true;
    });
    return () => sub.remove();
  }, [isNowPlayingOpen, reduceMotion, slideY, closeNowPlaying]);

  useEffect(() => {
    if (reduceMotion) {
      artScale.setValue(1);
      return;
    }
    Animated.spring(artScale, {
      toValue: isPlaying ? 1 : 0.94,
      friction: 7,
      tension: 60,
      useNativeDriver: true,
    }).start();
  }, [isPlaying, reduceMotion, artScale]);

  if (!isNowPlayingOpen || !currentTrack) return null;

  const [bg1] = getArtworkGradient(currentTrack.artworkSeed);
  const fav = isFavorite(currentTrack.id);
  const upcoming = queueIndex >= 0 ? queue.slice(queueIndex + 1, queueIndex + 6) : queue.slice(0, 5);

  const handleToggleFav = () => {
    toggleFavorite(currentTrack.id);
    if (!reduceMotion) {
      Animated.sequence([
        Animated.timing(favScale, {
          toValue: 1.32,
          duration: 110,
          useNativeDriver: true,
        }),
        Animated.spring(favScale, {
          toValue: 1,
          friction: 5,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  const handlePlayPause = () => {
    togglePlayPause();
    if (!reduceMotion) {
      Animated.sequence([
        Animated.timing(playScale, {
          toValue: 0.9,
          duration: 80,
          useNativeDriver: true,
        }),
        Animated.spring(playScale, {
          toValue: 1,
          friction: 5,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  return (
    <Animated.View
      style={[
        styles.overlay,
        { transform: [{ translateY: slideY }] },
      ]}
    >
      <LinearGradient
        colors={[bg1 + '88', colors.background, colors.background]}
        locations={[0, 0.42, 1]}
        style={styles.flex}
      >
        <SafeAreaView style={styles.flex}>
          {/* Top navigation */}
          <View style={styles.topBar}>
            <Pressable
              onPress={closeNowPlaying}
              style={[
                styles.topIconBtn,
                { backgroundColor: colors.surfaceContainerHigh + 'CC' },
              ]}
              accessibilityLabel="Minimize player"
            >
              <Ionicons
                name="chevron-down"
                size={22}
                color={colors.onSurface}
              />
            </Pressable>

            <View style={styles.topCenter}>
              <Text
                style={[
                  TYPOGRAPHY.labelSm,
                  { color: colors.onSurfaceVariant, letterSpacing: 0.6 },
                ]}
              >
                PLAYING FROM LIBRARY
              </Text>
              <Text
                numberOfLines={1}
                style={[TYPOGRAPHY.labelLg, { color: colors.onSurface }]}
              >
                {currentTrack.album}
              </Text>
            </View>

            <Pressable
              onPress={() => openSongActions(currentTrack)}
              style={[
                styles.topIconBtn,
                { backgroundColor: colors.surfaceContainerHigh + 'CC' },
              ]}
              accessibilityLabel="More options"
            >
              <Ionicons
                name="ellipsis-vertical"
                size={20}
                color={colors.onSurface}
              />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
          >
            {/* Error banner if file fails to decode */}
            {playbackError && (
              <Pressable
                onPress={clearPlaybackError}
                style={[
                  styles.errorBanner,
                  { backgroundColor: colors.errorContainer },
                ]}
              >
                <Ionicons
                  name="warning-outline"
                  size={16}
                  color={colors.onErrorContainer}
                />
                <Text
                  style={[
                    TYPOGRAPHY.bodySm,
                    { color: colors.onErrorContainer, flex: 1 },
                  ]}
                >
                  {playbackError}
                </Text>
              </Pressable>
            )}

            {/* Large Artwork */}
            <View style={styles.artworkStage}>
              <Animated.View style={{ transform: [{ scale: artScale }] }}>
                <Artwork
                  uri={currentTrack.artworkUri}
                  seed={currentTrack.artworkSeed}
                  size={ART_SIZE}
                  borderRadius={RADIUS.xxl}
                />
              </Animated.View>
            </View>

            {/* Subtle animated waveform */}
            <View style={styles.waveformWrap}>
              <WaveformVisualizer
                isPlaying={isPlaying}
                barCount={18}
                height={20}
                barWidth={3}
                gap={4}
                color={colors.secondary}
              />
            </View>

            {/* Title, Artist, Favorite */}
            <View style={styles.metaRow}>
              <View style={styles.metaText}>
                <Text
                  numberOfLines={1}
                  style={[TYPOGRAPHY.headlineMd, { color: colors.onSurface }]}
                >
                  {currentTrack.title}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[
                    TYPOGRAPHY.bodyLg,
                    { color: colors.onSurfaceVariant },
                  ]}
                >
                  {currentTrack.artist}
                </Text>
              </View>

              <Animated.View style={{ transform: [{ scale: favScale }] }}>
                <Pressable
                  onPress={handleToggleFav}
                  hitSlop={10}
                  style={[
                    styles.favBtn,
                    { backgroundColor: colors.surfaceContainerHigh },
                  ]}
                  accessibilityLabel={
                    fav ? 'Remove from favorites' : 'Add to favorites'
                  }
                >
                  <Ionicons
                    name={fav ? 'heart' : 'heart-outline'}
                    size={22}
                    color={fav ? colors.primary : colors.onSurface}
                  />
                </Pressable>
              </Animated.View>
            </View>

            {/* Progress bar */}
            <View style={styles.progressSection}>
              <ProgressBar
                position={position}
                duration={duration}
                onSeek={seekTo}
                qualityLabel={currentTrack.qualityLabel}
              />
            </View>

            {/* Transport controls */}
            <View style={styles.transport}>
              <Pressable
                onPress={toggleShuffle}
                hitSlop={10}
                accessibilityLabel="Toggle shuffle"
              >
                <Ionicons
                  name="shuffle"
                  size={22}
                  color={isShuffle ? colors.secondary : colors.onSurfaceVariant}
                />
              </Pressable>

              <Pressable
                onPress={playPrevious}
                hitSlop={10}
                accessibilityLabel="Previous track"
              >
                <Ionicons
                  name="play-skip-back"
                  size={30}
                  color={colors.onSurface}
                />
              </Pressable>

              <Animated.View style={{ transform: [{ scale: playScale }] }}>
                <Pressable
                  onPress={handlePlayPause}
                  style={[
                    styles.playMainBtn,
                    { backgroundColor: colors.primaryContainer },
                  ]}
                  accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
                >
                  <Ionicons
                    name={isPlaying ? 'pause' : 'play'}
                    size={32}
                    color={colors.onPrimaryContainer}
                    style={!isPlaying ? { marginLeft: 3 } : undefined}
                  />
                </Pressable>
              </Animated.View>

              <Pressable
                onPress={playNext}
                hitSlop={10}
                accessibilityLabel="Next track"
              >
                <Ionicons
                  name="play-skip-forward"
                  size={30}
                  color={colors.onSurface}
                />
              </Pressable>

              <Pressable
                onPress={cycleRepeatMode}
                hitSlop={10}
                style={styles.repeatWrap}
                accessibilityLabel={`Repeat mode: ${repeatMode}`}
              >
                <Ionicons
                  name="repeat"
                  size={22}
                  color={
                    repeatMode === 'off'
                      ? colors.onSurfaceVariant
                      : colors.secondary
                  }
                />
                {repeatMode === 'one' && (
                  <View
                    style={[
                      styles.repeatOneDot,
                      { backgroundColor: colors.secondary },
                    ]}
                  >
                    <Text style={styles.repeatOneText}>1</Text>
                  </View>
                )}
              </Pressable>
            </View>

            {/* Quick utility row */}
            <View style={styles.utilityRow}>
              <Pressable
                onPress={() => setSleepModalOpen(true)}
                style={[
                  styles.utilityPill,
                  { backgroundColor: colors.surfaceContainer },
                ]}
              >
                <Ionicons
                  name="moon-outline"
                  size={15}
                  color={
                    sleepTimerRemainingSec > 0
                      ? colors.secondary
                      : colors.onSurfaceVariant
                  }
                />
                <Text
                  style={[
                    TYPOGRAPHY.labelSm,
                    {
                      color:
                        sleepTimerRemainingSec > 0
                          ? colors.secondary
                          : colors.onSurfaceVariant,
                    },
                  ]}
                >
                  {sleepTimerRemainingSec > 0
                    ? `${Math.ceil(sleepTimerRemainingSec / 60)}m left`
                    : 'Sleep timer'}
                </Text>
              </Pressable>

              <Pressable
                onPress={openQueue}
                style={[
                  styles.utilityPill,
                  { backgroundColor: colors.surfaceContainer },
                ]}
              >
                <Ionicons
                  name="list-outline"
                  size={15}
                  color={colors.onSurfaceVariant}
                />
                <Text
                  style={[
                    TYPOGRAPHY.labelSm,
                    { color: colors.onSurfaceVariant },
                  ]}
                >
                  Manage queue ({queue.length})
                </Text>
              </Pressable>
            </View>

            {/* Tabs: Up Next | Lyrics | Info */}
            <View
              style={[
                styles.tabsWrap,
                { backgroundColor: colors.surfaceContainerLow },
              ]}
            >
              {(
                [
                  { key: 'upNext', label: 'Up Next', icon: 'list-outline' },
                  { key: 'lyrics', label: 'Lyrics', icon: 'document-text-outline' },
                  { key: 'info', label: 'Info', icon: 'information-circle-outline' },
                ] as { key: DetailTab; label: string; icon: keyof typeof Ionicons.glyphMap }[]
              ).map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <Pressable
                    key={tab.key}
                    onPress={() => setActiveTab(tab.key)}
                    style={[
                      styles.tabBtn,
                      active && {
                        backgroundColor: colors.surfaceContainerHigh,
                      },
                    ]}
                  >
                    <Ionicons
                      name={tab.icon}
                      size={15}
                      color={active ? colors.onSurface : colors.onSurfaceVariant}
                    />
                    <Text
                      style={[
                        TYPOGRAPHY.labelMd,
                        {
                          color: active
                            ? colors.onSurface
                            : colors.onSurfaceVariant,
                        },
                      ]}
                    >
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Tab panel */}
            <View
              style={[
                styles.tabPanel,
                { backgroundColor: colors.surfaceContainerLow },
              ]}
            >
              {activeTab === 'upNext' && (
                <View style={{ gap: 6 }}>
                  {upcoming.length === 0 ? (
                    <Text
                      style={[
                        TYPOGRAPHY.bodyMd,
                        {
                          color: colors.onSurfaceVariant,
                          textAlign: 'center',
                          paddingVertical: SPACING.md,
                        },
                      ]}
                    >
                      No upcoming tracks in queue.
                    </Text>
                  ) : (
                    upcoming.map((t) => (
                      <TrackRow
                        key={t.id}
                        track={t}
                        isFavorite={isFavorite(t.id)}
                        onPress={() => playTrack(t, queue)}
                        showFormatBadge={false}
                      />
                    ))
                  )}
                </View>
              )}

              {activeTab === 'lyrics' && (
                <Text
                  style={[
                    TYPOGRAPHY.bodyMd,
                    {
                      color: colors.onSurfaceVariant,
                      lineHeight: 22,
                      textAlign: 'center',
                      paddingVertical: SPACING.md,
                    },
                  ]}
                >
                  {currentTrack.lyrics ||
                    'No embedded LRC lyrics found in local file metadata.'}
                </Text>
              )}

              {activeTab === 'info' && (
                <View style={{ gap: SPACING.sm }}>
                  {[
                    { label: 'Format', value: currentTrack.qualityLabel },
                    { label: 'Duration', value: formatDuration(duration) },
                    { label: 'File size', value: formatBytes(currentTrack.fileSize) },
                    { label: 'Album', value: currentTrack.album },
                    { label: 'Folder', value: currentTrack.folder },
                  ].map((row) => (
                    <View key={row.label} style={styles.infoRow}>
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
                          { color: colors.onSurface, flexShrink: 1 },
                        ]}
                      >
                        {row.value}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>

      {/* Sleep Timer modal */}
      <Modal
        visible={sleepModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSleepModalOpen(false)}
      >
        <Pressable
          style={[styles.sleepBackdrop, { backgroundColor: colors.scrim }]}
          onPress={() => setSleepModalOpen(false)}
        >
          <View
            style={[
              styles.sleepCard,
              { backgroundColor: colors.surfaceContainerHigh },
            ]}
          >
            <Text style={[TYPOGRAPHY.headlineSm, { color: colors.onSurface }]}>
              Sleep timer
            </Text>
            <View style={styles.sleepGrid}>
              {SLEEP_OPTIONS.map((mins) => {
                const active = sleepTimerMinutes === mins;
                return (
                  <Pressable
                    key={mins}
                    onPress={() => {
                      setSleepTimer(mins);
                      setSleepModalOpen(false);
                    }}
                    style={[
                      styles.sleepChip,
                      {
                        backgroundColor: active
                          ? colors.primaryContainer
                          : colors.surfaceContainer,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        TYPOGRAPHY.labelLg,
                        {
                          color: active
                            ? colors.onPrimaryContainer
                            : colors.onSurface,
                        },
                      ]}
                    >
                      {mins === 0 ? 'Off' : `${mins} min`}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Pressable>
      </Modal>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 50,
    elevation: 20,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.pageMargin,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  topIconBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topCenter: {
    flex: 1,
    alignItems: 'center',
    gap: 1,
  },
  scroll: {
    paddingHorizontal: SPACING.pageMargin,
    paddingBottom: SPACING.xl,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    padding: SPACING.sm,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.sm,
  },
  artworkStage: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
  waveformWrap: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  metaText: {
    flex: 1,
    gap: 2,
  },
  favBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressSection: {
    marginBottom: SPACING.lg,
  },
  transport: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xs,
    marginBottom: SPACING.lg,
  },
  playMainBtn: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  repeatWrap: {
    position: 'relative',
  },
  repeatOneDot: {
    position: 'absolute',
    right: -4,
    top: -4,
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  repeatOneText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#00363E',
  },
  utilityRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  utilityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  tabsWrap: {
    flexDirection: 'row',
    borderRadius: RADIUS.lg,
    padding: 4,
    gap: 4,
    marginBottom: SPACING.sm,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.md,
  },
  tabPanel: {
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.md,
  },
  sleepBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.pageMargin,
  },
  sleepCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: RADIUS.xxl,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  sleepGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  sleepChip: {
    width: '31%',
    flexGrow: 1,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
  },
});
