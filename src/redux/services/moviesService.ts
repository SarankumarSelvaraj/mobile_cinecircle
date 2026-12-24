/*************************************************
 * CineCircle
 * moviesService.ts
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import { apiClient } from './apiClient';

// ─── Shape returned by GET /movies/search (lite, search-only fields) ─────────
// The OMDb backend normalizeSearchItem returns only these fields.
export interface ApiMovieSearchItem {
  provider: 'OMDB';
  providerMovieId: string;   // IMDb ID string e.g. "tt0111161"
  title: string;
  year?: number | null;
  posterPath?: string | null;
  type?: string;
  source?: { name: string; url: string };
}

// ─── Full detail shape returned by GET /movies/provider/:imdbId ──────────────
// The OMDb backend normalizeDetail returns all these fields.
export interface ApiMovie {
  provider: 'OMDB';
  providerMovieId: string;   // IMDb ID string e.g. "tt0111161"
  title: string;
  year?: number | null;
  rated?: string | null;
  released?: string | null;
  runtime?: number | null;
  genres?: string[];
  director?: string | null;
  writers?: string[];
  cast?: string[];
  overview?: string;
  language?: string;
  country?: string | null;
  awards?: string | null;
  posterPath?: string | null;
  backdropPath?: string | null;
  ratings?: Array<{ Source: string; Value: string }>;
  imdbRating?: number | null;
  imdbVotes?: string | null;
  type?: string;
  source?: { name: string; url: string };
  // Fields not in OMDb detail but kept for compat with helpers.ts
  originalLanguage?: string;
  genreIds?: number[];
  providerRating?: number | null;
  providerVoteCount?: number;
  releaseDate?: string;
}

export interface MoviesListResponse {
  success: boolean;
  data: ApiMovie[];
  meta?: { hasMore: boolean; nextCursor?: string };
}

export interface SearchListResponse {
  success: boolean;
  data: ApiMovieSearchItem[];
  meta?: { page: number; totalResults: number; totalPages: number; hasMore: boolean };
}

export interface MovieDetailResponse {
  success: boolean;
  data: ApiMovie;
}

export interface MovieReviewsResponse {
  success: boolean;
  data: any[];
  meta?: { hasMore: boolean; nextCursor?: string };
}

export const moviesService = apiClient.injectEndpoints({
  endpoints: builder => ({
    // Returns lite search items — providerMovieId + title + year + posterPath only.
    // Use getMovieByProviderId to fetch full detail for a specific result.
    searchMovies: builder.query<SearchListResponse, string>({
      query: q => `/movies/search?q=${encodeURIComponent(q)}`,
      providesTags: ['Movie'],
    }),

    getTrendingMovies: builder.query<MoviesListResponse, void>({
      query: () => '/movies/trending',
      providesTags: ['Movie'],
    }),

    getPopularMovies: builder.query<MoviesListResponse, void>({
      query: () => '/movies/popular',
      providesTags: ['Movie'],
    }),

    // Fetch full movie detail by IMDb ID string e.g. "tt0111161"
    getMovieByProviderId: builder.query<MovieDetailResponse, string>({
      query: imdbId => `/movies/provider/${imdbId}`,
      providesTags: (_result, _error, imdbId) => [
        { type: 'Movie', id: imdbId },
      ],
    }),

    // providerMovieId is the raw IMDb ID string ("tt0111161").
    // Backend: GET /reviews/movie/:providerMovieId — expects the numeric form (111161).
    getMovieReviews: builder.query<MovieReviewsResponse, string>({
      query: providerMovieId => `/reviews/movie/${providerMovieId}`,
      providesTags: (_result, _error, providerMovieId) => [
        { type: 'Review', id: providerMovieId },
      ],
    }),

    getSimilarMovies: builder.query<MoviesListResponse, string>({
      query: movieId => `/movies/${movieId}/similar`,
      providesTags: ['Movie'],
    }),
  }),
});

export const {
  useSearchMoviesQuery,
  useLazySearchMoviesQuery,
  useGetTrendingMoviesQuery,
  useGetPopularMoviesQuery,
  useGetMovieByProviderIdQuery,
  useLazyGetMovieByProviderIdQuery,
  useGetMovieReviewsQuery,
  useGetSimilarMoviesQuery,
} = moviesService;
