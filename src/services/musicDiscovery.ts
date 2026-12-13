import { Platform } from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import * as DocumentPicker from 'expo-document-picker';
import { PermissionStatus, Track } from '../types/music';
import {
  hashString,
  inferAudioFormat,
  parseArtistTitleFromFilename,
} from '../utils/format';

const SUPPORTED_EXTENSIONS = new Set([
  'mp3',
  'aac',
  'm4a',
  'flac',
  'wav',
  'ogg',
  'opus',
  'alac',
  'aiff',
]);

const EXCLUDED_FOLDER_PATTERNS = [
  'whatsapp voice notes',
  'whatsapp audio',
  'whatsapp/media',
  'whatsapp business',
  'telegram audio',
  'telegram/telegram audio',
  'telegram video',
  'signal',
  'viber',
  'callrecordings',
  'call recordings',
  'call_recordings',
  'callrecord',
  'voice recorder',
  'voicerecorder',
  'miui/sound_recorder',
  'sound_recorder',
  'ringtones',
  'notifications',
  'alarms',
  '/media/audio/ui',
  '/media/audio/notifications',
  '/media/audio/ringtones',
  '/media/audio/alarms',
];

const EXCLUDED_FILENAME_PATTERNS = [
  /^ptt-\d{8}-wa\d+/i, // WhatsApp voice notes (e.g. PTT-20261213-WA0001.opus)
  /^aud-\d{8}-wa\d+/i, // WhatsApp received voice/audio notes
  /^vn-\d+/i,
  /^voice[-_ ]?\d+/i,
];

function isNonMusicAudio(uri: string, filename: string, durationSeconds: number): boolean {
  // Skip tiny UI sounds / notification chimes / accidental clips
  if (durationSeconds > 0 && durationSeconds < 5) {
    return true;
  }

  const lowerName = filename.toLowerCase();
  if (EXCLUDED_FILENAME_PATTERNS.some((pattern) => pattern.test(lowerName))) {
    return true;
  }

  let decodedUri = uri.toLowerCase();
  try {
    decodedUri = decodeURIComponent(uri).toLowerCase();
  } catch {
    // keep raw lowercase uri
  }

  if (EXCLUDED_FOLDER_PATTERNS.some((part) => decodedUri.includes(part))) {
    return true;
  }

  // WhatsApp voice notes are commonly stored as .opus inside numbered folders (e.g. /202650/PTT-...)
  if (decodedUri.includes('whatsapp') && (lowerName.endsWith('.opus') || lowerName.endsWith('.ogg'))) {
    return true;
  }

  return false;
}

function extractExtension(filename: string): string {
  const idx = filename.lastIndexOf('.');
  if (idx < 0) return '';
  return filename.slice(idx + 1).toLowerCase();
}

function extractFolderPath(uri: string, filename: string): string {
  try {
    const decoded = decodeURIComponent(uri);
    const cleaned = decoded.replace(/^file:\/\//, '');
    if (filename && cleaned.endsWith(filename)) {
      const folder = cleaned.slice(0, cleaned.length - filename.length - 1);
      const parts = folder.split('/').filter(Boolean);
      if (parts.length >= 2) {
        return `/${parts.slice(-2).join('/')}`;
      }
      if (parts.length === 1) {
        return `/${parts[0]}`;
      }
    }
    const parts = cleaned.split('/').filter(Boolean);
    if (parts.length >= 2) {
      return `/${parts.slice(-3, -1).join('/')}`;
    }
  } catch {
    // ignore malformed URI
  }
  return '/Device Music';
}

export async function getMediaPermissionStatus(): Promise<PermissionStatus> {
  if (Platform.OS === 'web') {
    return 'granted';
  }
  try {
    const { status } = await MediaLibrary.getPermissionsAsync(false, ['audio']);
    if (status === 'granted') return 'granted';
    if (status === 'denied') return 'denied';
    return 'undetermined';
  } catch {
    return 'undetermined';
  }
}

export async function requestMediaPermission(): Promise<PermissionStatus> {
  if (Platform.OS === 'web') {
    return 'granted';
  }
  try {
    const res = await MediaLibrary.requestPermissionsAsync(false, ['audio']);
    if (res.status === 'granted') return 'granted';
    // Fallback without granularPermissions on older Android / Expo Go builds
    if (res.status === 'denied' && res.canAskAgain) {
      const retry = await MediaLibrary.requestPermissionsAsync(false);
      if (retry.status === 'granted') return 'granted';
    }
    return 'denied';
  } catch (err) {
    console.warn('[Vesper] Permission request failed:', err);
    return 'denied';
  }
}

export async function scanDeviceAudioLibrary(): Promise<{
  tracks: Track[];
  permission: PermissionStatus;
  error?: string;
}> {
  if (Platform.OS === 'web') {
    return {
      tracks: [],
      permission: 'granted',
    };
  }

  try {
    const { status } = await MediaLibrary.getPermissionsAsync(false, ['audio']);
    if (status !== 'granted') {
      return {
        tracks: [],
        permission: status === 'denied' ? 'denied' : 'undetermined',
      };
    }

    const collected: Track[] = [];
    const seen = new Set<string>();
    let assets: MediaLibrary.Asset[] = [];

    try {
      assets = await new MediaLibrary.Query()
        .eq(MediaLibrary.AssetField.MEDIA_TYPE, MediaLibrary.MediaType.AUDIO)
        .orderBy({ key: MediaLibrary.AssetField.CREATION_TIME, ascending: false })
        .limit(500)
        .exe();
    } catch (queryErr) {
      console.warn('[Vesper] Ordered media query failed, retrying simple query:', queryErr);
      assets = await new MediaLibrary.Query()
        .eq(MediaLibrary.AssetField.MEDIA_TYPE, MediaLibrary.MediaType.AUDIO)
        .limit(500)
        .exe();
    }

    for (const asset of assets) {
      let info: MediaLibrary.AssetInfo;
      try {
        info = await asset.getInfo();
      } catch (infoErr) {
        console.warn('[Vesper] Skipping asset due to getInfo error:', infoErr);
        continue;
      }

      const filename = info.filename || asset.id;
      const ext = extractExtension(filename);
      if (ext && !SUPPORTED_EXTENSIONS.has(ext)) {
        continue;
      }
      if (!info.uri || seen.has(info.uri)) {
        continue;
      }
      seen.add(info.uri);

      const parsed = parseArtistTitleFromFilename(filename);
      const formatInfo = inferAudioFormat(filename);
      const folder = extractFolderPath(info.uri, filename);
      const rawDuration =
        typeof info.duration === 'number' && Number.isFinite(info.duration)
          ? info.duration
          : 0;
      // On Android, MediaStore stores audio duration in milliseconds.
      // Convert ms -> seconds (guard against any build that already returns seconds).
      const durationSeconds =
        Platform.OS === 'android' && rawDuration > 1000
          ? rawDuration / 1000
          : rawDuration;

      if (isNonMusicAudio(info.uri, filename, durationSeconds)) {
        continue;
      }

      collected.push({
        id: `ml_${info.id}`,
        title: parsed.title,
        artist: parsed.artist,
        album: folder.split('/').filter(Boolean).pop() || 'Local Library',
        genre: 'Local Audio',
        folder,
        uri: info.uri,
        duration: durationSeconds,
        dateAdded: info.creationTime ?? Date.now(),
        format: formatInfo.format,
        qualityLabel: formatInfo.qualityLabel,
        artworkSeed: hashString(filename + info.id),
      });
    }

    return {
      tracks: collected,
      permission: 'granted',
    };
  } catch (err) {
    return {
      tracks: [],
      permission: 'granted',
      error: err instanceof Error ? err.message : 'Unable to scan local media library.',
    };
  }
}

export async function pickLocalAudioFiles(): Promise<Track[]> {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['audio/*', 'application/ogg', 'audio/flac'],
      multiple: true,
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets?.length) {
      return [];
    }

    const now = Date.now();
    return result.assets
      .filter((asset) => {
        const ext = extractExtension(asset.name);
        return !ext || SUPPORTED_EXTENSIONS.has(ext);
      })
      .map((asset, index) => {
        const parsed = parseArtistTitleFromFilename(asset.name);
        const formatInfo = inferAudioFormat(asset.name);
        const id = `imp_${hashString(asset.uri + asset.name)}`;

        return {
          id,
          title: parsed.title,
          artist: parsed.artist,
          album: 'Imported Audio',
          genre: 'Imported',
          folder: '/Imported',
          uri: asset.uri,
          duration: 0,
          dateAdded: now + index,
          fileSize: asset.size,
          format: formatInfo.format,
          qualityLabel: formatInfo.qualityLabel,
          artworkSeed: hashString(asset.name),
          isImported: true,
        };
      });
  } catch {
    return [];
  }
}
