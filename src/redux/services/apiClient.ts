/*************************************************
 * CineCircle
 * apiClient.ts
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store';
import { API_BASE_URL } from '../../configs';

const baseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    headers.set('Content-Type', 'application/json');
    return headers;
  },
});

export const apiClient = createApi({
  reducerPath: 'apiClient',
  baseQuery,
  tagTypes: [
    'User',
    'Movie',
    'Review',
    'Post',
    'Comment',
    'Watchlist',
    'Follow',
    'Feed',
    'Notification',
    'AiHistory',
  ],
  endpoints: () => ({}),
});
