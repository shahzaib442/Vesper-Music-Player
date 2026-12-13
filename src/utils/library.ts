import {
  AlbumGroup,
  ArtistGroup,
  FolderGroup,
  GenreGroup,
  SortDirection,
  SortField,
  Track,
} from '../types/music';
import { hashString } from './format';

export function filterTracksByQuery(tracks: Track[], query: string): Track[] {
  const q = query.trim().toLowerCase();
  if (!q) return tracks;
  return tracks.filter(
    (t) =>
      t.title.toLowerCase().includes(q) ||
      t.artist.toLowerCase().includes(q) ||
      t.album.toLowerCase().includes(q) ||
      t.genre.toLowerCase().includes(q) ||
      t.folder.toLowerCase().includes(q)
  );
}

export function sortTracks(
  tracks: Track[],
  field: SortField,
  direction: SortDirection
): Track[] {
  const copy = [...tracks];
  const factor = direction === 'asc' ? 1 : -1;

  copy.sort((a, b) => {
    switch (field) {
      case 'title':
        return a.title.localeCompare(b.title) * factor;
      case 'artist': {
        const cmp = a.artist.localeCompare(b.artist);
        return (cmp !== 0 ? cmp : a.title.localeCompare(b.title)) * factor;
      }
      case 'album': {
        const cmp = a.album.localeCompare(b.album);
        return (cmp !== 0 ? cmp : (a.trackNumber ?? 0) - (b.trackNumber ?? 0)) * factor;
      }
      case 'duration':
        return (a.duration - b.duration) * factor;
      case 'dateAdded':
      default:
        return (a.dateAdded - b.dateAdded) * factor;
    }
  });

  return copy;
}

export function groupByAlbum(tracks: Track[]): AlbumGroup[] {
  const map = new Map<string, Track[]>();
  for (const track of tracks) {
    const key = `${track.album}||${track.artist}`;
    const existing = map.get(key);
    if (existing) {
      existing.push(track);
    } else {
      map.set(key, [track]);
    }
  }

  return Array.from(map.entries())
    .map(([key, albumTracks]) => {
      const first = albumTracks[0];
      return {
        id: key,
        name: first.album,
        artist: first.artist,
        trackCount: albumTracks.length,
        totalDuration: albumTracks.reduce((sum, t) => sum + t.duration, 0),
        artworkUri: albumTracks.find((t) => t.artworkUri)?.artworkUri,
        artworkSeed: hashString(key),
        tracks: [...albumTracks].sort(
          (a, b) => (a.trackNumber ?? 0) - (b.trackNumber ?? 0)
        ),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function groupByArtist(tracks: Track[]): ArtistGroup[] {
  const map = new Map<string, Track[]>();
  for (const track of tracks) {
    const existing = map.get(track.artist);
    if (existing) {
      existing.push(track);
    } else {
      map.set(track.artist, [track]);
    }
  }

  return Array.from(map.entries())
    .map(([name, artistTracks]) => {
      const albums = new Set(artistTracks.map((t) => t.album));
      return {
        id: name,
        name,
        albumCount: albums.size,
        trackCount: artistTracks.length,
        artworkUri: artistTracks.find((t) => t.artworkUri)?.artworkUri,
        artworkSeed: hashString(name),
        tracks: artistTracks,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function groupByFolder(tracks: Track[]): FolderGroup[] {
  const map = new Map<string, Track[]>();
  for (const track of tracks) {
    const path = track.folder || '/Local Audio';
    const existing = map.get(path);
    if (existing) {
      existing.push(track);
    } else {
      map.set(path, [track]);
    }
  }

  return Array.from(map.entries())
    .map(([path, folderTracks]) => {
      const segments = path.split('/').filter(Boolean);
      return {
        id: path,
        path,
        name: segments[segments.length - 1] ?? path,
        trackCount: folderTracks.length,
        totalSize: folderTracks.reduce((sum, t) => sum + (t.fileSize ?? 0), 0),
        tracks: folderTracks,
      };
    })
    .sort((a, b) => a.path.localeCompare(b.path));
}

export function groupByGenre(tracks: Track[]): GenreGroup[] {
  const map = new Map<string, Track[]>();
  for (const track of tracks) {
    const genre = track.genre || 'Unclassified';
    const existing = map.get(genre);
    if (existing) {
      existing.push(track);
    } else {
      map.set(genre, [track]);
    }
  }

  return Array.from(map.entries())
    .map(([name, genreTracks]) => ({
      id: name,
      name,
      trackCount: genreTracks.length,
      artworkSeed: hashString(name),
      tracks: genreTracks,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function shuffleArray<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
