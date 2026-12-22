/*************************************************
 * CineCircle
 * socialService.ts
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import { apiClient } from './apiClient';
import { IUser, IPost, IComment, IReview, IWatchlistItem } from '../../entities';

interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta?: { hasMore: boolean; nextCursor?: string | null };
}

interface SingleResponse<T> {
  success: boolean;
  data: T;
}

// Feed
export interface FeedParams {
  limit?: number;
  cursor?: string;
}

// Reviews
export interface CreateReviewPayload {
  providerMovieId: number;
  rating: number;
  title?: string;
  body: string;
  containsSpoilers: boolean;
}

export interface UpdateReviewPayload {
  reviewId: string;
  rating?: number;
  title?: string;
  body?: string;
  containsSpoilers?: boolean;
}

// Posts
export interface CreatePostPayload {
  text: string;
  providerMovieId?: number;
  visibility?: 'PUBLIC' | 'FOLLOWERS';
}

export interface UpdatePostPayload {
  postId: string;
  text: string;
}

// Comments
export interface CreateCommentPayload {
  postId: string;
  body: string;
}

export interface UpdateCommentPayload {
  commentId: string;
  body: string;
}

// Watchlist
export interface WatchlistPayload {
  providerMovieId: number;
  status: 'WANT_TO_WATCH' | 'WATCHED';
}

// Users
export interface UpdateProfilePayload {
  displayName?: string;
  username?: string;
  bio?: string;
  avatarUrl?: string;
  favoriteGenres?: number[];
  preferredLanguages?: string[];
}

export const socialService = apiClient.injectEndpoints({
  endpoints: builder => ({
    // Feed
    // Backend: app.use("/api/v1/feed", routerPosts)
    // Route inside router: GET "/feed/following"
    // Full URL: /api/v1/feed/feed/following
    // RTK Query path (relative to API_BASE_URL /api/v1): /feed/feed/following
    getFollowingFeed: builder.query<PaginatedResponse<IPost>, FeedParams>({
      query: ({ limit = 20, cursor } = {}) => {
        // URLSearchParams is not available in Hermes — build query string manually.
        let qs = `limit=${limit}`;
        if (cursor) qs += `&cursor=${encodeURIComponent(cursor)}`;
        return `/feed/feed/following?${qs}`;
      },
      providesTags: ['Feed'],
    }),

    // Reviews
    createReview: builder.mutation<SingleResponse<IReview>, CreateReviewPayload>({
      query: data => ({ url: '/reviews', method: 'POST', body: data }),
      invalidatesTags: ['Review'],
    }),

    updateReview: builder.mutation<SingleResponse<IReview>, UpdateReviewPayload>(
      {
        query: ({ reviewId, ...data }) => ({
          url: `/reviews/${reviewId}`,
          method: 'PATCH',
          body: data,
        }),
        invalidatesTags: ['Review'],
      },
    ),

    deleteReview: builder.mutation<void, string>({
      query: reviewId => ({ url: `/reviews/${reviewId}`, method: 'DELETE' }),
      invalidatesTags: ['Review'],
    }),

    getUserReviews: builder.query<PaginatedResponse<IReview>, string>({
      query: username => `/users/${username}/reviews`,
      providesTags: ['Review'],
    }),

    // Posts
    createPost: builder.mutation<SingleResponse<IPost>, CreatePostPayload>({
      query: data => ({ url: '/posts', method: 'POST', body: data }),
      invalidatesTags: ['Post', 'Feed'],
    }),

    getPost: builder.query<SingleResponse<IPost>, string>({
      query: postId => `/posts/${postId}`,
      providesTags: (_result, _error, postId) => [{ type: 'Post', id: postId }],
    }),

    updatePost: builder.mutation<SingleResponse<IPost>, UpdatePostPayload>({
      query: ({ postId, ...data }) => ({
        url: `/posts/${postId}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Post', 'Feed'],
    }),

    deletePost: builder.mutation<void, string>({
      query: postId => ({ url: `/posts/${postId}`, method: 'DELETE' }),
      invalidatesTags: ['Post', 'Feed'],
    }),

    likePost: builder.mutation<void, { postId: string; liked: boolean }>({
      query: ({ postId, liked }) => ({
        url: `/posts/${postId}/like`,
        method: liked ? 'DELETE' : 'POST',
      }),
      invalidatesTags: ['Post', 'Feed'],
    }),

    // Comments
    getComments: builder.query<PaginatedResponse<IComment>, string>({
      query: postId => `/posts/${postId}/comments`,
      providesTags: (_result, _error, postId) => [
        { type: 'Comment', id: postId },
      ],
    }),

    createComment: builder.mutation<
      SingleResponse<IComment>,
      CreateCommentPayload
    >({
      query: ({ postId, ...data }) => ({
        url: `/posts/${postId}/comments`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: (_result, _error, { postId }) => [
        { type: 'Comment', id: postId },
      ],
    }),

    updateComment: builder.mutation<
      SingleResponse<IComment>,
      UpdateCommentPayload
    >({
      query: ({ commentId, ...data }) => ({
        url: `/comments/${commentId}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Comment'],
    }),

    deleteComment: builder.mutation<void, string>({
      query: commentId => ({
        url: `/comments/${commentId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Comment'],
    }),

    // Watchlist
    getWatchlist: builder.query<PaginatedResponse<IWatchlistItem>, void>({
      query: () => '/watchlist',
      providesTags: ['Watchlist'],
    }),

    addToWatchlist: builder.mutation<
      SingleResponse<IWatchlistItem>,
      WatchlistPayload
    >({
      query: data => ({ url: '/watchlist', method: 'POST', body: data }),
      invalidatesTags: ['Watchlist'],
    }),

    updateWatchlistItem: builder.mutation<
      SingleResponse<IWatchlistItem>,
      { itemId: string; status: 'WANT_TO_WATCH' | 'WATCHED' }
    >({
      query: ({ itemId, ...data }) => ({
        url: `/watchlist/${itemId}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Watchlist'],
    }),

    removeFromWatchlist: builder.mutation<void, string>({
      query: itemId => ({ url: `/watchlist/${itemId}`, method: 'DELETE' }),
      invalidatesTags: ['Watchlist'],
    }),

    // Users
    getUserProfile: builder.query<SingleResponse<IUser>, string>({
      query: username => `/users/${username}`,
      providesTags: (_result, _error, username) => [
        { type: 'User', id: username },
      ],
    }),

    updateProfile: builder.mutation<
      SingleResponse<IUser>,
      UpdateProfilePayload
    >({
      query: data => ({ url: '/users/me', method: 'PATCH', body: data }),
      invalidatesTags: ['User'],
    }),

    followUser: builder.mutation<void, { userId: string; following: boolean }>({
      query: ({ userId, following }) => ({
        url: `/users/${userId}/follow`,
        method: following ? 'DELETE' : 'POST',
      }),
      invalidatesTags: ['Follow', 'User'],
    }),

    getFollowers: builder.query<PaginatedResponse<IUser>, string>({
      query: username => `/users/${username}/followers`,
      providesTags: ['Follow'],
    }),

    getFollowing: builder.query<PaginatedResponse<IUser>, string>({
      query: username => `/users/${username}/following`,
      providesTags: ['Follow'],
    }),

    searchUsers: builder.query<PaginatedResponse<IUser>, string>({
      query: q => `/users/search?q=${encodeURIComponent(q)}`,
      providesTags: ['User'],
    }),

    getSuggestedUsers: builder.query<PaginatedResponse<IUser>, void>({
      query: () => '/users/suggested',
      providesTags: ['User'],
    }),
  }),
});

export const {
  useGetFollowingFeedQuery,
  useLazyGetFollowingFeedQuery,
  useCreateReviewMutation,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
  useGetUserReviewsQuery,
  useCreatePostMutation,
  useGetPostQuery,
  useUpdatePostMutation,
  useDeletePostMutation,
  useLikePostMutation,
  useGetCommentsQuery,
  useCreateCommentMutation,
  useUpdateCommentMutation,
  useDeleteCommentMutation,
  useGetWatchlistQuery,
  useAddToWatchlistMutation,
  useUpdateWatchlistItemMutation,
  useRemoveFromWatchlistMutation,
  useGetUserProfileQuery,
  useLazyGetUserProfileQuery,
  useUpdateProfileMutation,
  useFollowUserMutation,
  useGetFollowersQuery,
  useGetFollowingQuery,
  useSearchUsersQuery,
  useLazySearchUsersQuery,
  useGetSuggestedUsersQuery,
} = socialService;
