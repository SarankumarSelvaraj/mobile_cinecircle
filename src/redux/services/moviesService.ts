/*************************************************
 * CineCircle
 * moviesService.ts
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import {apiClient} from './apiClient';

export interface ApiMovie {
  providerMovieId: number;
  title: string;
  year?: number | null;
  releaseDate?: string;
  originalLanguage?: string;
  genreIds?: number[];
  providerRating?: number | null;
  providerVoteCount?: number;
  overview?: string;
  posterPath?: string | null;
  backdropPath?: string | null;
  runtime?: number | null;
  director?: {name?: string} | null;
}

export interface MoviesListResponse {
  success: boolean;
  data: ApiMovie[];
  meta?: {hasMore: boolean; nextCursor?: string};
}

export interface MovieDetailResponse {
  success: boolean;
  data: ApiMovie;
}

export interface MovieReviewsResponse {
  success: boolean;
  data: any[];
  meta?: {hasMore: boolean; nextCursor?: string};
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

    getMovieByProviderId: builder.query<MovieDetailResponse, number>({
      query: providerId => `/movies/provider/${providerId}`,
      providesTags: (_result, _error, providerId) => [
        {type: 'Movie', id: providerId},
      ],
    }),

    getMovieReviews: builder.query<MovieReviewsResponse, string>({
      query: movieId => `/movies/${movieId}/reviews`,
      providesTags: (_result, _error, movieId) => [
        {type: 'Review', id: movieId},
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
