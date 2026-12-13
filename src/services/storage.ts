import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AppSettings,
  DEFAULT_SETTINGS,
  Playlist,
  Track,
} from '../types/music';

const KEYS = {
  settings: '@vesper/settings_v1',
  favorites: '@vesper/favorites_v1',
  playlists: '@vesper/playlists_v1',
  recentlyPlayed: '@vesper/recent_v1',
  queue: '@vesper/queue_v1',
  currentTrackId: '@vesper/current_track_v1',
  importedTracks: '@vesper/imported_tracks_v1',
  lastScanAt: '@vesper/last_scan_v1',
} as const;

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota or unavailable platform; fail gracefully
  }
}

export interface PersistedState {
  settings: AppSettings;
  favoriteIds: string[];
  playlists: Playlist[];
  recentlyPlayedIds: string[];
  queueIds: string[];
  currentTrackId: string | null;
  importedTracks: Track[];
  lastScanAt: number | null;
}

export async function loadPersistedState(): Promise<PersistedState> {
  const [
    rawSettings,
    favoriteIds,
    playlists,
    recentlyPlayedIds,
    queueIds,
    currentTrackId,
    importedTracks,
    lastScanAt,
  ] = await Promise.all([
    readJson<Partial<AppSettings>>(KEYS.settings, {}),
    readJson<string[]>(KEYS.favorites, []),
    readJson<Playlist[]>(KEYS.playlists, []),
    readJson<string[]>(KEYS.recentlyPlayed, []),
    readJson<string[]>(KEYS.queue, []),
    readJson<string | null>(KEYS.currentTrackId, null),
    readJson<Track[]>(KEYS.importedTracks, []),
    readJson<number | null>(KEYS.lastScanAt, null),
  ]);

  return {
    settings: { ...DEFAULT_SETTINGS, ...rawSettings },
    favoriteIds: Array.isArray(favoriteIds) ? favoriteIds : [],
    playlists: Array.isArray(playlists) ? playlists : [],
    recentlyPlayedIds: Array.isArray(recentlyPlayedIds) ? recentlyPlayedIds : [],
    queueIds: Array.isArray(queueIds) ? queueIds : [],
    currentTrackId: typeof currentTrackId === 'string' ? currentTrackId : null,
    importedTracks: Array.isArray(importedTracks) ? importedTracks : [],
    lastScanAt: typeof lastScanAt === 'number' ? lastScanAt : null,
  };
}

export const persistSettings = (settings: AppSettings) =>
  writeJson(KEYS.settings, settings);

export const persistFavorites = (ids: string[]) =>
  writeJson(KEYS.favorites, ids);

export const persistPlaylists = (playlists: Playlist[]) =>
  writeJson(KEYS.playlists, playlists);

export const persistRecentlyPlayed = (ids: string[]) =>
  writeJson(KEYS.recentlyPlayed, ids);

export const persistQueue = (ids: string[]) =>
  writeJson(KEYS.queue, ids);

export const persistCurrentTrackId = (id: string | null) =>
  writeJson(KEYS.currentTrackId, id);

export const persistImportedTracks = (tracks: Track[]) =>
  writeJson(KEYS.importedTracks, tracks);

export const persistLastScanAt = (ts: number | null) =>
  writeJson(KEYS.lastScanAt, ts);
