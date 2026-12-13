import { AccentKey, ThemeMode } from '../theme/tokens';

export type RepeatMode = 'off' | 'all' | 'one';

export type SortField = 'dateAdded' | 'title' | 'artist' | 'album' | 'duration';

export type SortDirection = 'asc' | 'desc';

export type LibraryCategory = 'songs' | 'albums' | 'artists' | 'folders' | 'genres';

export type EqPreset =
  | 'Flat'
  | 'Acoustic'
  | 'Bass Boost'
  | 'Vocal Clarity'
  | 'Electronic'
  | 'Late Night';

export type PermissionStatus = 'undetermined' | 'granted' | 'denied';

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  folder: string;
  uri: string;
  duration: number; // seconds
  dateAdded: number; // epoch ms
  fileSize?: number; // bytes
  format: string; // e.g. FLAC, MP3, M4A, AAC, WAV, OGG, OPUS
  qualityLabel: string; // e.g. "FLAC • 24-BIT / 96 KHZ"
  trackNumber?: number;
  artworkUri?: string;
  artworkSeed: number;
  lyrics?: string;
  isImported?: boolean;
}

export interface AlbumGroup {
  id: string;
  name: string;
  artist: string;
  trackCount: number;
  totalDuration: number;
  artworkUri?: string;
  artworkSeed: number;
  tracks: Track[];
}

export interface ArtistGroup {
  id: string;
  name: string;
  albumCount: number;
  trackCount: number;
  artworkUri?: string;
  artworkSeed: number;
  tracks: Track[];
}

export interface FolderGroup {
  id: string;
  path: string;
  name: string;
  trackCount: number;
  totalSize: number;
  tracks: Track[];
}

export interface GenreGroup {
  id: string;
  name: string;
  trackCount: number;
  artworkSeed: number;
  tracks: Track[];
}

export interface Playlist {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface AppSettings {
  themeMode: ThemeMode;
  accentKey: AccentKey;
  reduceMotion: boolean;
  gaplessPlayback: boolean;
  crossfadeSeconds: number; // 0, 2, 3, 5, 8
  defaultRepeatMode: RepeatMode;
  defaultShuffle: boolean;
  eqPreset: EqPreset;
  playbackSpeed: number; // 0.75, 1.0, 1.25, 1.5, 2.0
  defaultSortField: SortField;
  defaultSortDirection: SortDirection;
  excludedFolders: string[];
  hasCompletedOnboarding: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  themeMode: 'dark',
  accentKey: 'violet',
  reduceMotion: false,
  gaplessPlayback: true,
  crossfadeSeconds: 3,
  defaultRepeatMode: 'all',
  defaultShuffle: false,
  eqPreset: 'Acoustic',
  playbackSpeed: 1.0,
  defaultSortField: 'dateAdded',
  defaultSortDirection: 'desc',
  excludedFolders: [],
  hasCompletedOnboarding: false,
};

export type SleepTimerOption = 0 | 5 | 15 | 30 | 45 | 60;
