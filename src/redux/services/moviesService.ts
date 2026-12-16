/*************************************************
 * CineCircle
 * moviesService.ts
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import { apiClient } from './apiClient';

export interface ApiMovie {
  // OMDb backend returns IMDb IDs like "tt0111161" (string)
  providerMovieId: string;
  title: string;
  year?: number | null;
  releaseDate?: string;
  originalLanguage?: string;
  language?: string;
  genres?: string[];
  genreIds?: number[];
  providerRating?: number | null;
  imdbRating?: number | null;
  imdbVotes?: string | null;
  providerVoteCount?: number;
  overview?: string;
  posterPath?: string | null;
  backdropPath?: string | null;
  runtime?: number | null;
  director?: string | { name?: string } | null;
  rated?: string | null;
  released?: string | null;
  cast?: string[];
  writers?: string[];
  awards?: string | null;
  country?: string | null;
  ratings?: Array<{ Source: string; Value: string }>;
  type?: string;
  source?: { name: string; url: string };
}

export interface MoviesListResponse {
  success: boolean;
  data: ApiMovie[];
  meta?: { hasMore: boolean; nextCursor?: string };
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
    searchMovies: builder.query<MoviesListResponse, string>({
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

    // IMDb ID string e.g. "tt0111161"
    getMovieByProviderId: builder.query<MovieDetailResponse, string>({
      query: imdbId => `/movies/provider/${imdbId}`,
      providesTags: (_result, _error, imdbId) => [
        { type: 'Movie', id: imdbId },
      ],
    }),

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
