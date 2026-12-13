import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { usePlayer } from '../context/MusicPlayerContext';
import { RADIUS, SPACING, TYPOGRAPHY } from '../theme/tokens';
import { EmptyState } from '../components/EmptyState';
import { TrackRow } from '../components/TrackRow';

export function QueueScreen() {
  const { colors } = useTheme();
  const {
    isQueueOpen,
    closeQueue,
    queue,
    currentTrack,
    isPlaying,
    playTrack,
    moveQueueItem,
    removeFromQueue,
    clearQueue,
  } = usePlayer();

  return (
    <Modal
      visible={isQueueOpen}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={closeQueue}
    >
      <SafeAreaView
        style={[styles.safe, { backgroundColor: colors.background }]}
      >
        <View style={styles.header}>
          <Pressable
            onPress={closeQueue}
            style={[
              styles.iconCircle,
              { backgroundColor: colors.surfaceContainerHigh },
            ]}
          >
            <Ionicons name="close" size={20} color={colors.onSurface} />
          </Pressable>

          <Text style={[TYPOGRAPHY.headlineSm, { color: colors.onSurface }]}>
            Queue
          </Text>

          <Pressable
            onPress={clearQueue}
            disabled={queue.length <= 1}
            style={{ opacity: queue.length <= 1 ? 0.4 : 1 }}
          >
            <Text style={[TYPOGRAPHY.labelMd, { color: colors.error }]}>
              Clear
            </Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {currentTrack && (
            <View style={styles.section}>
              <Text
                style={[
                  TYPOGRAPHY.monoSm,
                  styles.sectionLabel,
                  { color: colors.secondary },
                ]}
              >
                NOW PLAYING
              </Text>
              <View
                style={[
                  styles.currentCard,
                  { backgroundColor: colors.surfaceContainer },
                ]}
              >
                <TrackRow
                  track={currentTrack}
                  isCurrent
                  isPlaying={isPlaying}
                  onPress={closeQueue}
                  showFormatBadge
                />
              </View>
            </View>
          )}

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text
                style={[
                  TYPOGRAPHY.monoSm,
                  styles.sectionLabel,
                  { color: colors.onSurfaceVariant },
                ]}
              >
                UP NEXT • {queue.length} {queue.length === 1 ? 'TRACK' : 'TRACKS'}
              </Text>
            </View>

            {queue.length === 0 ? (
              <EmptyState
                icon="list-outline"
                title="Queue is empty"
                description="Add tracks from your library to play next or at the end of the queue."
                primaryLabel="Done"
                onPrimaryPress={closeQueue}
                compact
              />
            ) : (
              <View style={{ gap: 6 }}>
                {queue.map((track, idx) => (
                  <TrackRow
                    key={`${track.id}_${idx}`}
                    track={track}
                    isCurrent={currentTrack?.id === track.id}
                    isPlaying={isPlaying && currentTrack?.id === track.id}
                    onPress={() => playTrack(track, queue)}
                    showFormatBadge={false}
                    trailing={
                      <View style={styles.controls}>
                        <Pressable
                          onPress={() => moveQueueItem(idx, idx - 1)}
                          disabled={idx === 0}
                          hitSlop={6}
                          style={{ opacity: idx === 0 ? 0.25 : 1 }}
                          accessibilityLabel="Move track up"
                        >
                          <Ionicons
                            name="chevron-up"
                            size={18}
                            color={colors.onSurfaceVariant}
                          />
                        </Pressable>
                        <Pressable
                          onPress={() => moveQueueItem(idx, idx + 1)}
                          disabled={idx === queue.length - 1}
                          hitSlop={6}
                          style={{
                            opacity: idx === queue.length - 1 ? 0.25 : 1,
                          }}
                          accessibilityLabel="Move track down"
                        >
                          <Ionicons
                            name="chevron-down"
                            size={18}
                            color={colors.onSurfaceVariant}
                          />
                        </Pressable>
                        <Pressable
                          onPress={() => removeFromQueue(idx)}
                          hitSlop={6}
                          accessibilityLabel="Remove from queue"
                        >
                          <Ionicons
                            name="close-circle-outline"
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
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.pageMargin,
    paddingVertical: SPACING.sm,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: SPACING.pageMargin,
    paddingBottom: SPACING.xl,
  },
  section: {
    marginTop: SPACING.md,
  },
  sectionHeader: {
    marginBottom: SPACING.xs,
  },
  sectionLabel: {
    marginBottom: SPACING.xs,
    letterSpacing: 0.6,
  },
  currentCard: {
    borderRadius: RADIUS.xl,
    padding: 4,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
