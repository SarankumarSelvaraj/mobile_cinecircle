/*************************************************
 * CineCircle
 * index.ts
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

export { COLOR } from './colors';
export { FONT_SIZE, FONT_WEIGHT, LINE_HEIGHT } from './typography';
export { END_POINT, API_BASE_URL, TMDB_IMAGE_BASE } from './apiURL';

export const ASYNC_STORAGE_KEYS = {
  accessToken: 'cinecircle:accessToken',
  refreshToken: 'cinecircle:refreshToken',
  user: 'cinecircle:user',
  watchlist: 'cinecircle:watchlist',
  reviews: 'cinecircle:reviews',
  posts: 'cinecircle:posts',
  following: 'cinecircle:following',
  profile: 'cinecircle:profile',
  rememberedEmail: 'cinecircle:rememberedEmail',
} as const;
