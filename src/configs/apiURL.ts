/*************************************************
 * CineCircle
 * apiURL.ts
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

// Switch to your deployed backend URL for production builds.
// For local development with Android emulator use 10.0.2.2; for iOS simulator use localhost.
// 10.0.2.2 is the Android emulator's alias for the host machine's localhost.
// If running on a physical device, replace with your machine's local IP (e.g. 192.168.x.x).

// export const API_BASE_URL = 'http://10.0.2.2:5000/api/v1';  // Android emulator
// export const API_BASE_URL = 'http://localhost:5000/api/v1';   // iOS simulator
// export const API_BASE_URL = 'http://172.16.14.169:5000/api/v1'; // Physical device (Wi-Fi IP)
export const API_BASE_URL = 'https://cinecircle-backend-latest-1.onrender.com/api/v1'; // backend server



export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export const END_POINT = {
  auth: {
    register: `${API_BASE_URL}/auth/register`,
    login: `${API_BASE_URL}/auth/login`,
    logout: `${API_BASE_URL}/auth/logout`,
    refresh: `${API_BASE_URL}/auth/refresh`,
    me: `${API_BASE_URL}/auth/me`,
    changePassword: `${API_BASE_URL}/auth/password`,
  },
  users: {
    getByUsername: (username: string) => `${API_BASE_URL}/users/${username}`,
    updateMe: `${API_BASE_URL}/users/me`,
    getFollowers: (username: string) =>
      `${API_BASE_URL}/users/${username}/followers`,
    getFollowing: (username: string) =>
      `${API_BASE_URL}/users/${username}/following`,
    follow: (userId: string) => `${API_BASE_URL}/users/${userId}/follow`,
    search: `${API_BASE_URL}/users/search`,
    getReviews: (username: string) =>
      `${API_BASE_URL}/users/${username}/reviews`,
    suggested: `${API_BASE_URL}/users/suggested`,
  },
  movies: {
    search: `${API_BASE_URL}/movies/search`,
    trending: `${API_BASE_URL}/movies/trending`,
    popular: `${API_BASE_URL}/movies/popular`,
    getById: (movieId: string) => `${API_BASE_URL}/movies/${movieId}`,
    getByProviderId: (providerId: number) =>
      `${API_BASE_URL}/movies/provider/${providerId}`,
    getReviews: (movieId: string) =>
      `${API_BASE_URL}/movies/${movieId}/reviews`,
    getSimilar: (movieId: string) =>
      `${API_BASE_URL}/movies/${movieId}/similar`,
  },
  reviews: {
    create: `${API_BASE_URL}/reviews`,
    update: (reviewId: string) => `${API_BASE_URL}/reviews/${reviewId}`,
    delete: (reviewId: string) => `${API_BASE_URL}/reviews/${reviewId}`,
    like: (reviewId: string) => `${API_BASE_URL}/reviews/${reviewId}/like`,
  },
  watchlist: {
    list: `${API_BASE_URL}/watchlist`,
    create: `${API_BASE_URL}/watchlist`,
    update: (itemId: string) => `${API_BASE_URL}/watchlist/${itemId}`,
    delete: (itemId: string) => `${API_BASE_URL}/watchlist/${itemId}`,
  },
  posts: {
    create: `${API_BASE_URL}/posts`,
    getById: (postId: string) => `${API_BASE_URL}/posts/${postId}`,
    update: (postId: string) => `${API_BASE_URL}/posts/${postId}`,
    delete: (postId: string) => `${API_BASE_URL}/posts/${postId}`,
    like: (postId: string) => `${API_BASE_URL}/posts/${postId}/like`,
    getComments: (postId: string) =>
      `${API_BASE_URL}/posts/${postId}/comments`,
    addComment: (postId: string) =>
      `${API_BASE_URL}/posts/${postId}/comments`,
  },
  comments: {
    update: (commentId: string) => `${API_BASE_URL}/comments/${commentId}`,
    delete: (commentId: string) => `${API_BASE_URL}/comments/${commentId}`,
  },
  feed: {
    following: `${API_BASE_URL}/feed/following`,
  },
  ai: {
    chat: `${API_BASE_URL}/ai/chat`,
    history: `${API_BASE_URL}/ai/history`,
  },
} as const;
