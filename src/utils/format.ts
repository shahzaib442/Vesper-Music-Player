export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatTotalDuration(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
}

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) {
    return 'Local file';
  }
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function cleanFileTitle(filename: string): string {
  return filename
    .replace(/\.[^/.]+$/, '')
    .replace(/^\d+[\s._-]+/, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function parseArtistTitleFromFilename(filename: string): {
  artist: string;
  title: string;
} {
  const base = cleanFileTitle(filename);
  const parts = base.split(/\s[-–—]\s/);
  if (parts.length >= 2) {
    return {
      artist: parts[0].trim() || 'Unknown artist',
      title: parts.slice(1).join(' - ').trim() || base,
    };
  }
  return {
    artist: 'Local artist',
    title: base || 'Untitled track',
  };
}

export function inferAudioFormat(filename: string): {
  format: string;
  qualityLabel: string;
} {
  const match = filename.toLowerCase().match(/\.([a-z0-9]+)$/);
  const ext = match ? match[1] : 'mp3';
  switch (ext) {
    case 'flac':
      return { format: 'FLAC', qualityLabel: 'FLAC • LOSSLESS' };
    case 'wav':
      return { format: 'WAV', qualityLabel: 'WAV • UNCOMPRESSED' };
    case 'm4a':
    case 'aac':
      return { format: ext.toUpperCase(), qualityLabel: `${ext.toUpperCase()} • HIGH QUALITY` };
    case 'ogg':
      return { format: 'OGG', qualityLabel: 'OGG • VORBIS' };
    case 'opus':
      return { format: 'OPUS', qualityLabel: 'OPUS • HIGH EFFICIENCY' };
    default:
      return { format: ext.toUpperCase(), qualityLabel: `${ext.toUpperCase()} • LOCAL AUDIO` };
  }
}

export function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

const ARTWORK_GRADIENTS: [string, string, string][] = [
  ['#3B1D7A', '#1E1B4B', '#0E0E13'],
  ['#0F4C5C', '#1D2D50', '#131318'],
  ['#4C1D95', '#312E81', '#181825'],
  ['#1E3A5F', '#0C4A6E', '#0E172A'],
  ['#581C87', '#3B0764', '#131318'],
  ['#115E59', '#164E63', '#0F172A'],
  ['#6D28D9', '#4338CA', '#1B1B20'],
  ['#312E81', '#0F766E', '#131318'],
];

export function getArtworkGradient(seed: number): [string, string, string] {
  return ARTWORK_GRADIENTS[Math.abs(seed) % ARTWORK_GRADIENTS.length];
}
