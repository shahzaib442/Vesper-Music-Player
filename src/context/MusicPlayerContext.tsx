import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Linking, Platform } from 'react-native';
import {
  AudioPlayer,
  AudioStatus,
  createAudioPlayer,
  setAudioModeAsync,
} from 'expo-audio';
import * as Haptics from 'expo-haptics';
import {
  AppSettings,
  DEFAULT_SETTINGS,
  PermissionStatus,
  Playlist,
  RepeatMode,
  SleepTimerOption,
  Track,
} from '../types/music';
import {
  getMediaPermissionStatus,
  pickLocalAudioFiles,
  requestMediaPermission,
  scanDeviceAudioLibrary,
} from '../services/musicDiscovery';
import {
  loadPersistedState,
  persistCurrentTrackId,
  persistFavorites,
  persistImportedTracks,
  persistLastScanAt,
  persistPlaylists,
  persistQueue,
  persistRecentlyPlayed,
  persistSettings,
} from '../services/storage';
import { shuffleArray } from '../utils/library';
import { ThemeProvider } from '../theme/ThemeContext';

interface PlaybackPositionValue {
  position: number;
  duration: number;
}

const PlaybackPositionContext = createContext<PlaybackPositionValue>({
  position: 0,
  duration: 0,
});

export function usePlaybackPosition(): PlaybackPositionValue {
  return useContext(PlaybackPositionContext);
}

interface MusicPlayerContextValue {
  // Initialization & library
  isHydrated: boolean;
  isScanning: boolean;
  permissionStatus: PermissionStatus;
  scanError: string | null;
  lastScanAt: number | null;
  tracks: Track[];
  favoriteIds: string[];
  playlists: Playlist[];
  recentlyPlayed: Track[];

  // Playback state
  currentTrack: Track | null;
  queue: Track[];
  queueIndex: number;
  isPlaying: boolean;
  isShuffle: boolean;
  repeatMode: RepeatMode;
  playbackError: string | null;
  sleepTimerMinutes: SleepTimerOption;
  sleepTimerRemainingSec: number;

  // Settings
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;

  // Modals / overlays
  isNowPlayingOpen: boolean;
  openNowPlaying: () => void;
  closeNowPlaying: () => void;
  isQueueOpen: boolean;
  openQueue: () => void;
  closeQueue: () => void;
  actionTrack: Track | null;
  openSongActions: (track: Track) => void;
  closeSongActions: () => void;

  // Permission & library actions
  requestPermissionAndScan: () => Promise<PermissionStatus>;
  rescanLibrary: () => Promise<void>;
  importAudioFiles: () => Promise<number>;
  openDeviceSettings: () => void;
  completeOnboarding: () => void;

  // Playback actions
  playTrack: (track: Track, contextTracks?: Track[]) => Promise<void>;
  playTracks: (tracks: Track[], shuffle?: boolean, startIndex?: number) => Promise<void>;
  togglePlayPause: () => void;
  stopAndClear: () => void;
  playNext: () => void;
  playPrevious: () => void;
  seekTo: (seconds: number) => void;
  toggleShuffle: () => void;
  cycleRepeatMode: () => void;
  setSleepTimer: (minutes: SleepTimerOption) => void;
  clearPlaybackError: () => void;

  // Queue actions
  playNextInQueue: (track: Track) => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (index: number) => void;
  moveQueueItem: (fromIndex: number, toIndex: number) => void;
  clearQueue: () => void;

  // Favorites
  isFavorite: (trackId: string) => boolean;
  toggleFavorite: (trackId: string) => void;

  // Playlists
  createPlaylist: (name: string, initialTrackId?: string) => Playlist;
  renamePlaylist: (playlistId: string, name: string) => void;
  deletePlaylist: (playlistId: string) => void;
  addTrackToPlaylist: (playlistId: string, trackId: string) => void;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  movePlaylistTrack: (playlistId: string, fromIndex: number, toIndex: number) => void;
}

const MusicPlayerContext = createContext<MusicPlayerContextValue | null>(null);

export function MusicPlayerProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [permissionStatus, setPermissionStatus] =
    useState<PermissionStatus>('undetermined');
  const [scanError, setScanError] = useState<string | null>(null);
  const [lastScanAt, setLastScanAt] = useState<number | null>(null);

  const [deviceTracks, setDeviceTracks] = useState<Track[]>([]);
  const [importedTracks, setImportedTracks] = useState<Track[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [recentlyPlayedIds, setRecentlyPlayedIds] = useState<string[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  const [queueIds, setQueueIds] = useState<string[]>([]);
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('all');
  const [playbackError, setPlaybackError] = useState<string | null>(null);

  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<SleepTimerOption>(0);
  const [sleepTimerEndsAt, setSleepTimerEndsAt] = useState<number | null>(null);
  const [sleepTimerRemainingSec, setSleepTimerRemainingSec] = useState(0);

  const [isNowPlayingOpen, setIsNowPlayingOpen] = useState(false);
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [actionTrack, setActionTrack] = useState<Track | null>(null);

  const playerRef = useRef<AudioPlayer | null>(null);
  const statusSubRef = useRef<{ remove: () => void } | null>(null);
  const tracksRef = useRef<Track[]>([]);
  const queueIdsRef = useRef<string[]>([]);
  const currentTrackIdRef = useRef<string | null>(null);
  const repeatModeRef = useRef<RepeatMode>('all');
  const isShuffleRef = useRef(false);
  const speedRef = useRef(1.0);
  const positionRef = useRef(0);
  const seekLockUntilRef = useRef(0);
  const seekTargetRef = useRef(0);
  const didAutoFinishRef = useRef(false);

  // Merge device & imported tracks, excluding user-excluded folders
  const allTracks = useMemo(() => {
    const mergedMap = new Map<string, Track>();
    for (const t of [...importedTracks, ...deviceTracks]) {
      if (!settings.excludedFolders.includes(t.folder)) {
        mergedMap.set(t.id, t);
      }
    }
    return Array.from(mergedMap.values());
  }, [deviceTracks, importedTracks, settings.excludedFolders]);

  tracksRef.current = allTracks;
  queueIdsRef.current = queueIds;
  currentTrackIdRef.current = currentTrackId;
  repeatModeRef.current = repeatMode;
  isShuffleRef.current = isShuffle;
  speedRef.current = settings.playbackSpeed;

  const trackMap = useMemo(() => {
    const map = new Map<string, Track>();
    allTracks.forEach((t) => map.set(t.id, t));
    return map;
  }, [allTracks]);

  const queue = useMemo(
    () =>
      queueIds
        .map((id) => trackMap.get(id))
        .filter((t): t is Track => Boolean(t)),
    [queueIds, trackMap]
  );

  const currentTrack = useMemo(
    () => (currentTrackId ? trackMap.get(currentTrackId) ?? null : null),
    [currentTrackId, trackMap]
  );

  const queueIndex = useMemo(
    () => (currentTrackId ? queue.findIndex((t) => t.id === currentTrackId) : -1),
    [queue, currentTrackId]
  );

  const recentlyPlayed = useMemo(
    () =>
      recentlyPlayedIds
        .map((id) => trackMap.get(id))
        .filter((t): t is Track => Boolean(t)),
    [recentlyPlayedIds, trackMap]
  );

  const triggerHaptic = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  }, []);

  // Configure background audio mode once
  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    }).catch(() => {});

    return () => {
      statusSubRef.current?.remove();
      playerRef.current?.remove();
      playerRef.current = null;
    };
  }, []);

  const disposePlayer = useCallback(() => {
    statusSubRef.current?.remove();
    statusSubRef.current = null;
    if (playerRef.current) {
      try {
        playerRef.current.clearLockScreenControls();
      } catch {
        // ignore if not active
      }
      try {
        playerRef.current.pause();
        playerRef.current.remove();
      } catch {
        // ignore release error
      }
      playerRef.current = null;
    }
  }, []);

  const pushRecentTrack = useCallback((trackId: string) => {
    setRecentlyPlayedIds((prev) => {
      const next = [trackId, ...prev.filter((id) => id !== trackId)].slice(0, 24);
      persistRecentlyPlayed(next);
      return next;
    });
  }, []);

  const loadAndPlayTrackRef = useRef<(track: Track) => Promise<void>>(async () => {});

  const handleTrackFinished = useCallback(() => {
    const qIds = queueIdsRef.current;
    const curId = currentTrackIdRef.current;
    const repeat = repeatModeRef.current;

    if (repeat === 'one' && curId) {
      const player = playerRef.current;
      if (player) {
        try {
          player.seekTo(0);
          player.play();
          return;
        } catch {
          // fall through
        }
      }
    }

    if (qIds.length === 0) {
      setIsPlaying(false);
      return;
    }

    const idx = curId ? qIds.indexOf(curId) : -1;
    let nextIdx = idx + 1;

    if (isShuffleRef.current && qIds.length > 1) {
      let rand = Math.floor(Math.random() * qIds.length);
      if (rand === idx) rand = (rand + 1) % qIds.length;
      nextIdx = rand;
    }

    if (nextIdx >= qIds.length) {
      if (repeat === 'all') {
        nextIdx = 0;
      } else {
        setIsPlaying(false);
        return;
      }
    }

    const nextId = qIds[nextIdx];
    const nextTrack = tracksRef.current.find((t) => t.id === nextId);
    if (nextTrack) {
      loadAndPlayTrackRef.current(nextTrack);
    } else {
      setIsPlaying(false);
    }
  }, []);

  const loadAndPlayTrack = useCallback(
    async (track: Track) => {
      setPlaybackError(null);
      didAutoFinishRef.current = false;
      positionRef.current = 0;
      setCurrentTrackId(track.id);
      persistCurrentTrackId(track.id);
      pushRecentTrack(track.id);
      setPosition(0);
      setDuration(track.duration || 0);

      const metadata = {
        title: track.title,
        artist: track.artist,
        albumTitle: track.album,
        ...(track.artworkUri ? { artworkUrl: track.artworkUri } : {}),
      };

      const lockOptions = {
        showSeekForward: true,
        showSeekBackward: true,
        seekForwardIntervalSeconds: 10,
        seekBackwardIntervalSeconds: 10,
      };

      try {
        const existing = playerRef.current;
        if (existing) {
          existing.replace({ uri: track.uri });
          try {
            existing.setPlaybackRate(speedRef.current);
          } catch {
            // rate unsupported on some streams
          }
          try {
            existing.updateLockScreenMetadata(metadata);
          } catch {
            try {
              existing.setActiveForLockScreen(true, metadata, lockOptions);
            } catch {
              // ignore
            }
          }
          existing.play();
          setIsPlaying(true);
          return;
        }

        const player = createAudioPlayer(
          { uri: track.uri },
          { updateInterval: 100 }
        );
        playerRef.current = player;

        try {
          player.setPlaybackRate(speedRef.current);
        } catch {
          // rate unsupported on some streams
        }

        try {
          player.setActiveForLockScreen(true, metadata, lockOptions);
        } catch {
          // lock-screen controls may be unavailable in some environments
        }

        statusSubRef.current = player.addListener(
          'playbackStatusUpdate',
          (status: AudioStatus) => {
            const playingNow = Boolean(status.playing);
            setIsPlaying((prev) => (prev === playingNow ? prev : playingNow));
            const curTime = status.currentTime ?? 0;
            const now = Date.now();
            if (now < seekLockUntilRef.current) {
              if (Math.abs(curTime - seekTargetRef.current) < 1.5) {
                seekLockUntilRef.current = 0;
                positionRef.current = curTime;
                setPosition(curTime);
              }
            } else {
              positionRef.current = curTime;
              setPosition(curTime);
            }
            if (status.duration && status.duration > 0) {
              setDuration(status.duration);
              const activeId = currentTrackIdRef.current;
              if (activeId) {
                setImportedTracks((prev) => {
                  const found = prev.find((t) => t.id === activeId);
                  if (!found || found.duration > 0) return prev;
                  return prev.map((t) =>
                    t.id === activeId ? { ...t, duration: status.duration } : t
                  );
                });
              }
            }
            if (status.didJustFinish && !didAutoFinishRef.current) {
              didAutoFinishRef.current = true;
              handleTrackFinished();
            }
          }
        );

        player.play();
        setIsPlaying(true);
      } catch (err) {
        // Fallback: recreate player if replace() threw on a bad source
        try {
          disposePlayer();
          const fresh = createAudioPlayer(
            { uri: track.uri },
            { updateInterval: 100 }
          );
          playerRef.current = fresh;
          fresh.setActiveForLockScreen(true, metadata, lockOptions);
          statusSubRef.current = fresh.addListener(
            'playbackStatusUpdate',
            (status: AudioStatus) => {
              const playingNow = Boolean(status.playing);
              setIsPlaying((prev) => (prev === playingNow ? prev : playingNow));
              const curTime = status.currentTime ?? 0;
              positionRef.current = curTime;
              setPosition(curTime);
              if (status.duration && status.duration > 0) {
                setDuration(status.duration);
              }
              if (status.didJustFinish && !didAutoFinishRef.current) {
                didAutoFinishRef.current = true;
                handleTrackFinished();
              }
            }
          );
          fresh.play();
          setIsPlaying(true);
        } catch (fallbackErr) {
          setIsPlaying(false);
          setPlaybackError(
            fallbackErr instanceof Error
              ? `Unable to play "${track.title}": ${fallbackErr.message}`
              : err instanceof Error
                ? `Unable to play "${track.title}": ${err.message}`
                : `Unable to decode "${track.title}".`
          );
        }
      }
    },
    [disposePlayer, handleTrackFinished, pushRecentTrack]
  );

  loadAndPlayTrackRef.current = loadAndPlayTrack;

  // Hydrate state + check permission + scan local library
  useEffect(() => {
    let mounted = true;
    (async () => {
      const persisted = await loadPersistedState();
      if (!mounted) return;

      setSettings(persisted.settings);
      setFavoriteIds(persisted.favoriteIds);
      setPlaylists(persisted.playlists);
      setRecentlyPlayedIds(persisted.recentlyPlayedIds);
      setQueueIds(persisted.queueIds);
      setCurrentTrackId(persisted.currentTrackId);
      setImportedTracks(persisted.importedTracks);
      setLastScanAt(persisted.lastScanAt);
      setIsShuffle(persisted.settings.defaultShuffle);
      setRepeatMode(persisted.settings.defaultRepeatMode);

      const perm = await getMediaPermissionStatus();
      if (!mounted) return;
      setPermissionStatus(perm);

      if (perm === 'granted') {
        setIsScanning(true);
        const result = await scanDeviceAudioLibrary();
        if (mounted) {
          setDeviceTracks(result.tracks);
          setScanError(result.error ?? null);
          const now = Date.now();
          setLastScanAt(now);
          persistLastScanAt(now);
          setIsScanning(false);
        }
      }

      if (mounted) {
        setIsHydrated(true);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  // Sleep timer tick
  useEffect(() => {
    if (!sleepTimerEndsAt) {
      setSleepTimerRemainingSec(0);
      return;
    }

    const timer = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.ceil((sleepTimerEndsAt - Date.now()) / 1000)
      );
      setSleepTimerRemainingSec(remaining);
      if (remaining === 0) {
        playerRef.current?.pause();
        setIsPlaying(false);
        setSleepTimerEndsAt(null);
        setSleepTimerMinutes(0);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [sleepTimerEndsAt]);

  const setSleepTimer = useCallback((minutes: SleepTimerOption) => {
    setSleepTimerMinutes(minutes);
    if (minutes === 0) {
      setSleepTimerEndsAt(null);
      setSleepTimerRemainingSec(0);
    } else {
      setSleepTimerEndsAt(Date.now() + minutes * 60 * 1000);
      setSleepTimerRemainingSec(minutes * 60);
    }
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      persistSettings(next);
      if (patch.playbackSpeed !== undefined && playerRef.current) {
        try {
          playerRef.current.setPlaybackRate(patch.playbackSpeed);
        } catch {
          // ignore
        }
      }
      return next;
    });
  }, []);

  const rescanLibrary = useCallback(async () => {
    setIsScanning(true);
    setScanError(null);
    const result = await scanDeviceAudioLibrary();
    setPermissionStatus(result.permission);
    if (result.permission === 'granted') {
      setDeviceTracks(result.tracks);
      const now = Date.now();
      setLastScanAt(now);
      persistLastScanAt(now);
    }
    setScanError(result.error ?? null);
    setIsScanning(false);
  }, []);

  const requestPermissionAndScan = useCallback(async (): Promise<PermissionStatus> => {
    const status = await requestMediaPermission();
    setPermissionStatus(status);
    if (status === 'granted') {
      await rescanLibrary();
    }
    return status;
  }, [rescanLibrary]);

  const importAudioFiles = useCallback(async (): Promise<number> => {
    const picked = await pickLocalAudioFiles();
    if (picked.length === 0) return 0;

    setImportedTracks((prev) => {
      const map = new Map<string, Track>();
      [...picked, ...prev].forEach((t) => map.set(t.id, t));
      const next = Array.from(map.values());
      persistImportedTracks(next);
      return next;
    });
    return picked.length;
  }, []);

  const openDeviceSettings = useCallback(() => {
    Linking.openSettings().catch(() => {});
  }, []);

  const completeOnboarding = useCallback(() => {
    updateSettings({ hasCompletedOnboarding: true });
  }, [updateSettings]);

  const playTrack = useCallback(
    async (track: Track, contextTracks?: Track[]) => {
      triggerHaptic();
      const baseList =
        contextTracks && contextTracks.length > 0
          ? contextTracks
          : tracksRef.current.length > 0
            ? tracksRef.current
            : [track];

      const nextIds = baseList.map((t) => t.id);
      if (!nextIds.includes(track.id)) {
        nextIds.unshift(track.id);
      }
      setQueueIds(nextIds);
      persistQueue(nextIds);
      await loadAndPlayTrack(track);
    },
    [loadAndPlayTrack, triggerHaptic]
  );

  const playTracks = useCallback(
    async (list: Track[], shuffle = false, startIndex = 0) => {
      if (list.length === 0) return;
      triggerHaptic();
      setIsShuffle(shuffle);
      const ordered = shuffle ? shuffleArray(list) : list;
      const start = shuffle
        ? ordered[0]
        : ordered[Math.min(startIndex, ordered.length - 1)];
      const nextIds = ordered.map((t) => t.id);
      setQueueIds(nextIds);
      persistQueue(nextIds);
      await loadAndPlayTrack(start);
    },
    [loadAndPlayTrack, triggerHaptic]
  );

  const togglePlayPause = useCallback(() => {
    triggerHaptic();
    const player = playerRef.current;
    if (!player) {
      if (currentTrack) {
        loadAndPlayTrack(currentTrack);
      } else if (tracksRef.current.length > 0) {
        playTrack(tracksRef.current[0]);
      }
      return;
    }

    if (isPlaying) {
      player.pause();
      setIsPlaying(false);
    } else {
      player.play();
      setIsPlaying(true);
    }
  }, [currentTrack, isPlaying, loadAndPlayTrack, playTrack, triggerHaptic]);

  const stopAndClear = useCallback(() => {
    triggerHaptic();
    disposePlayer();
    setIsPlaying(false);
    positionRef.current = 0;
    setPosition(0);
    setDuration(0);
    setCurrentTrackId(null);
    persistCurrentTrackId(null);
    setIsNowPlayingOpen(false);
  }, [disposePlayer, triggerHaptic]);

  const playNext = useCallback(() => {
    triggerHaptic();
    const list =
      queueIdsRef.current.length > 0
        ? queueIdsRef.current
        : tracksRef.current.map((t) => t.id);
    if (list.length === 0) return;
    if (queueIdsRef.current.length === 0) {
      setQueueIds(list);
      persistQueue(list);
    }
    const idx = currentTrackIdRef.current
      ? list.indexOf(currentTrackIdRef.current)
      : -1;
    let nextIdx = idx + 1;
    if (isShuffleRef.current && list.length > 1) {
      let rand = Math.floor(Math.random() * list.length);
      if (rand === idx) rand = (rand + 1) % list.length;
      nextIdx = rand;
    } else if (nextIdx >= list.length) {
      nextIdx = 0;
    }
    const nextTrack = tracksRef.current.find((t) => t.id === list[nextIdx]);
    if (nextTrack) loadAndPlayTrack(nextTrack);
  }, [loadAndPlayTrack, triggerHaptic]);

  const playPrevious = useCallback(() => {
    triggerHaptic();
    if (positionRef.current > 3 && playerRef.current) {
      playerRef.current.seekTo(0);
      positionRef.current = 0;
      setPosition(0);
      return;
    }
    const list =
      queueIdsRef.current.length > 0
        ? queueIdsRef.current
        : tracksRef.current.map((t) => t.id);
    if (list.length === 0) return;
    if (queueIdsRef.current.length === 0) {
      setQueueIds(list);
      persistQueue(list);
    }
    const idx = currentTrackIdRef.current
      ? list.indexOf(currentTrackIdRef.current)
      : 0;
    const prevIdx = idx <= 0 ? list.length - 1 : idx - 1;
    const prevTrack = tracksRef.current.find((t) => t.id === list[prevIdx]);
    if (prevTrack) loadAndPlayTrack(prevTrack);
  }, [loadAndPlayTrack, triggerHaptic]);

  const seekTo = useCallback((seconds: number) => {
    const safe = Math.max(0, seconds);
    seekTargetRef.current = safe;
    seekLockUntilRef.current = Date.now() + 750;
    positionRef.current = safe;
    setPosition(safe);
    try {
      const p = playerRef.current?.seekTo(safe);
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          seekLockUntilRef.current = 0;
        });
      }
    } catch {
      seekLockUntilRef.current = 0;
    }
  }, []);

  const toggleShuffle = useCallback(() => {
    triggerHaptic();
    setIsShuffle((prev) => !prev);
  }, [triggerHaptic]);

  const cycleRepeatMode = useCallback(() => {
    triggerHaptic();
    setRepeatMode((prev) => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  }, [triggerHaptic]);

  const playNextInQueue = useCallback((track: Track) => {
    setQueueIds((prev) => {
      const filtered = prev.filter((id) => id !== track.id);
      const curId = currentTrackIdRef.current;
      const curIdx = curId ? filtered.indexOf(curId) : -1;
      const insertAt = curIdx >= 0 ? curIdx + 1 : 0;
      const next = [
        ...filtered.slice(0, insertAt),
        track.id,
        ...filtered.slice(insertAt),
      ];
      persistQueue(next);
      return next;
    });
  }, []);

  const addToQueue = useCallback((track: Track) => {
    setQueueIds((prev) => {
      if (prev.includes(track.id)) return prev;
      const next = [...prev, track.id];
      persistQueue(next);
      return next;
    });
  }, []);

  const removeFromQueue = useCallback((index: number) => {
    setQueueIds((prev) => {
      if (index < 0 || index >= prev.length) return prev;
      const next = [...prev];
      next.splice(index, 1);
      persistQueue(next);
      return next;
    });
  }, []);

  const moveQueueItem = useCallback((fromIndex: number, toIndex: number) => {
    setQueueIds((prev) => {
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.length ||
        toIndex >= prev.length ||
        fromIndex === toIndex
      ) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      persistQueue(next);
      return next;
    });
  }, []);

  const clearQueue = useCallback(() => {
    const keepCurrent = currentTrackIdRef.current
      ? [currentTrackIdRef.current]
      : [];
    setQueueIds(keepCurrent);
    persistQueue(keepCurrent);
  }, []);

  const isFavorite = useCallback(
    (trackId: string) => favoriteIds.includes(trackId),
    [favoriteIds]
  );

  const toggleFavorite = useCallback(
    (trackId: string) => {
      triggerHaptic();
      setFavoriteIds((prev) => {
        const next = prev.includes(trackId)
          ? prev.filter((id) => id !== trackId)
          : [trackId, ...prev];
        persistFavorites(next);
        return next;
      });
    },
    [triggerHaptic]
  );

  const createPlaylist = useCallback((name: string, initialTrackId?: string) => {
    const now = Date.now();
    const playlist: Playlist = {
      id: `pl_${now}_${Math.floor(Math.random() * 1000)}`,
      name: name.trim(),
      trackIds: initialTrackId ? [initialTrackId] : [],
      createdAt: now,
      updatedAt: now,
    };
    setPlaylists((prev) => {
      const next = [playlist, ...prev];
      persistPlaylists(next);
      return next;
    });
    return playlist;
  }, []);

  const renamePlaylist = useCallback((playlistId: string, name: string) => {
    setPlaylists((prev) => {
      const next = prev.map((pl) =>
        pl.id === playlistId
          ? { ...pl, name: name.trim(), updatedAt: Date.now() }
          : pl
      );
      persistPlaylists(next);
      return next;
    });
  }, []);

  const deletePlaylist = useCallback((playlistId: string) => {
    setPlaylists((prev) => {
      const next = prev.filter((pl) => pl.id !== playlistId);
      persistPlaylists(next);
      return next;
    });
  }, []);

  const addTrackToPlaylist = useCallback((playlistId: string, trackId: string) => {
    setPlaylists((prev) => {
      const next = prev.map((pl) => {
        if (pl.id !== playlistId || pl.trackIds.includes(trackId)) return pl;
        return {
          ...pl,
          trackIds: [...pl.trackIds, trackId],
          updatedAt: Date.now(),
        };
      });
      persistPlaylists(next);
      return next;
    });
  }, []);

  const removeTrackFromPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      setPlaylists((prev) => {
        const next = prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          return {
            ...pl,
            trackIds: pl.trackIds.filter((id) => id !== trackId),
            updatedAt: Date.now(),
          };
        });
        persistPlaylists(next);
        return next;
      });
    },
    []
  );

  const movePlaylistTrack = useCallback(
    (playlistId: string, fromIndex: number, toIndex: number) => {
      setPlaylists((prev) => {
        const next = prev.map((pl) => {
          if (pl.id !== playlistId) return pl;
          if (
            fromIndex < 0 ||
            toIndex < 0 ||
            fromIndex >= pl.trackIds.length ||
            toIndex >= pl.trackIds.length ||
            fromIndex === toIndex
          ) {
            return pl;
          }
          const copy = [...pl.trackIds];
          const [moved] = copy.splice(fromIndex, 1);
          copy.splice(toIndex, 0, moved);
          return { ...pl, trackIds: copy, updatedAt: Date.now() };
        });
        persistPlaylists(next);
        return next;
      });
    },
    []
  );

  const value = useMemo<MusicPlayerContextValue>(
    () => ({
      isHydrated,
      isScanning,
      permissionStatus,
      scanError,
      lastScanAt,
      tracks: allTracks,
      favoriteIds,
      playlists,
      recentlyPlayed,
      currentTrack,
      queue,
      queueIndex,
      isPlaying,
      isShuffle,
      repeatMode,
      playbackError,
      sleepTimerMinutes,
      sleepTimerRemainingSec,
      settings,
      updateSettings,
      isNowPlayingOpen,
      openNowPlaying: () => setIsNowPlayingOpen(true),
      closeNowPlaying: () => setIsNowPlayingOpen(false),
      isQueueOpen,
      openQueue: () => setIsQueueOpen(true),
      closeQueue: () => setIsQueueOpen(false),
      actionTrack,
      openSongActions: (track) => setActionTrack(track),
      closeSongActions: () => setActionTrack(null),
      requestPermissionAndScan,
      rescanLibrary,
      importAudioFiles,
      openDeviceSettings,
      completeOnboarding,
      playTrack,
      playTracks,
      togglePlayPause,
      stopAndClear,
      playNext,
      playPrevious,
      seekTo,
      toggleShuffle,
      cycleRepeatMode,
      setSleepTimer,
      clearPlaybackError: () => setPlaybackError(null),
      playNextInQueue,
      addToQueue,
      removeFromQueue,
      moveQueueItem,
      clearQueue,
      isFavorite,
      toggleFavorite,
      createPlaylist,
      renamePlaylist,
      deletePlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
      movePlaylistTrack,
    }),
    [
      isHydrated,
      isScanning,
      permissionStatus,
      scanError,
      lastScanAt,
      allTracks,
      favoriteIds,
      playlists,
      recentlyPlayed,
      currentTrack,
      queue,
      queueIndex,
      isPlaying,
      isShuffle,
      repeatMode,
      playbackError,
      sleepTimerMinutes,
      sleepTimerRemainingSec,
      settings,
      updateSettings,
      isNowPlayingOpen,
      isQueueOpen,
      actionTrack,
      requestPermissionAndScan,
      rescanLibrary,
      importAudioFiles,
      openDeviceSettings,
      completeOnboarding,
      playTrack,
      playTracks,
      togglePlayPause,
      stopAndClear,
      playNext,
      playPrevious,
      seekTo,
      toggleShuffle,
      cycleRepeatMode,
      setSleepTimer,
      playNextInQueue,
      addToQueue,
      removeFromQueue,
      moveQueueItem,
      clearQueue,
      isFavorite,
      toggleFavorite,
      createPlaylist,
      renamePlaylist,
      deletePlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
      movePlaylistTrack,
    ]
  );

  const positionValue = useMemo<PlaybackPositionValue>(
    () => ({ position, duration }),
    [position, duration]
  );

  return (
    <ThemeProvider
      themeMode={settings.themeMode}
      accentKey={settings.accentKey}
      reduceMotion={settings.reduceMotion}
    >
      <MusicPlayerContext.Provider value={value}>
        <PlaybackPositionContext.Provider value={positionValue}>
          {children}
        </PlaybackPositionContext.Provider>
      </MusicPlayerContext.Provider>
    </ThemeProvider>
  );
}

export function usePlayer(): MusicPlayerContextValue {
  const ctx = useContext(MusicPlayerContext);
  if (!ctx) {
    throw new Error('usePlayer must be used inside MusicPlayerProvider');
  }
  return ctx;
}
