/*************************************************
 * CineCircle
 * helpers.ts
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import { Platform } from 'react-native';
import { IMovie } from '../entities';
import { GENRE_NAMES, LANGUAGE_NAMES } from './constants';
import { TMDB_IMAGE_BASE } from '../configs';

export function isIOS(): boolean {
  return Platform.OS === 'ios';
}

export function getAvatarInitials(displayName: string): string {
  return (
    displayName
      .split(/\s+/)
      .map(part => part[0] ?? '')
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'CC'
  );
}

export function formatRuntime(minutes?: number | null): string {
  if (!minutes) return '—';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
}

const movieColors: Array<[string, string]> = [
  ['#d18b65', '#425b62'],
  ['#729576', '#d4a25b'],
  ['#5986a6', '#bd8f7a'],
  ['#ce994e', '#684e45'],
  ['#ad8560', '#51616a'],
];

export function getMovieColors(movieId: number): [string, string] {
  return movieColors[movieId % movieColors.length];
}

export function getPosterUrl(
  posterPath: string | null | undefined,
  size: 'w185' | 'w342' | 'w500' | 'w780' | 'original' = 'w342',
): string {
  if (!posterPath) return '';
  if (posterPath.startsWith('http')) return posterPath;
  return `${TMDB_IMAGE_BASE}/${size}${posterPath}`;
}

export function getBackdropUrl(
  backdropPath: string | null | undefined,
  size: 'w300' | 'w780' | 'w1280' | 'original' = 'w780',
): string {
  if (!backdropPath) return '';
  if (backdropPath.startsWith('http')) return backdropPath;
  return `${TMDB_IMAGE_BASE}/${size}${backdropPath}`;
}

export function formatRelativeTime(date: string | Date): string {
  const now = new Date();
  const target = typeof date === 'string' ? new Date(date) : date;
  const diffMs = now.getTime() - target.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;

  return `${Math.floor(diffDays / 365)}y ago`;
}

export function transformApiMovie(apiMovie: any): IMovie {
  // IMDb ID string ("tt0111161") or numeric TMDB id — use as-is for the movie id.
  const id = String(
    apiMovie.providerMovieId ?? apiMovie.imdbID ?? 'unknown',
  );

  const colorSeed = id.replace(/\D/g, '').slice(-6);
  const colors = getMovieColors(Number(colorSeed) || id.length);

  const imdbRating =
    typeof apiMovie.imdbRating === 'number' ? apiMovie.imdbRating : null;
  const providerRating =
    typeof apiMovie.providerRating === 'number'
      ? apiMovie.providerRating
      : null;
  const rawRating = imdbRating ?? providerRating ?? 0;
  const rating =
    rawRating > 5
      ? Math.max(0, Math.min(5, rawRating / 2))
      : Math.max(0, Math.min(5, rawRating));

  // OMDb language field is a comma-separated string e.g. "English, Hindi"
  const rawLanguage: string =
    apiMovie.language ??
    LANGUAGE_NAMES[apiMovie.originalLanguage ?? ''] ??
    'English';
  const language = rawLanguage.split(',')[0].trim();

  // Full detail has genres as string[]; search-lite has none — default to empty.
  const genres: string[] = Array.isArray(apiMovie.genres)
    ? (apiMovie.genres as string[]).slice(0, 3)
    : ((apiMovie.genreIds ?? []) as number[])
      .map((gid: number) => GENRE_NAMES[gid] ?? 'Cinema')
      .slice(0, 3);

  const director: string =
    typeof apiMovie.director === 'string'
      ? apiMovie.director
      : apiMovie.director?.name ?? 'Unknown';

  // posterPath from OMDb is already a full https URL, not a TMDB path fragment.
  const poster = apiMovie.posterPath ?? '';

  return {
    id,
    providerMovieId: id,
    provider: (apiMovie.provider as 'OMDB' | 'TMDB') ?? 'OMDB',
    title: apiMovie.title ?? 'Untitled',
    year:
      apiMovie.year ??
      (Number(String(apiMovie.releaseDate ?? '').slice(0, 4)) || undefined),
    rating,
    imdbRating,
    providerRating,
    votes: String(apiMovie.imdbVotes ?? apiMovie.providerVoteCount ?? 0),
    genres,
    genreIds: apiMovie.genreIds ?? [],
    language,
    originalLanguage: apiMovie.originalLanguage,
    runtime: apiMovie.runtime ?? null,
    runtimeDisplay: formatRuntime(apiMovie.runtime ?? null),
    director,
    overview: apiMovie.overview ?? 'No overview available.',
    poster,
    posterPath: apiMovie.posterPath ?? null,
    backdropPath: apiMovie.backdropPath ?? null,
    releaseDate: apiMovie.releaseDate,
    accent: colors[0],
    accent2: colors[1],
  };
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}…`;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
