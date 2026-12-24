/*************************************************
 * CineCircle
 * aiService.ts
 * Created by Sarankumar on 10/01/2025
 * Copyright ©
 *************************************************/

import {apiClient} from './apiClient';

export interface AiHistoryMessage {
  _id: string;
  role: 'user' | 'assistant';
  content: string;
  movieContextTitle: string | null;
  createdAt: string;
}

interface GetHistoryResponse {
  success: boolean;
  data: {
    messages: AiHistoryMessage[];
  };
}

interface ClearHistoryResponse {
  success: boolean;
  data: null;
}

export const aiService = apiClient.injectEndpoints({
  endpoints: builder => ({
    getAiHistory: builder.query<GetHistoryResponse, void>({
      query: () => '/ai/history',
      providesTags: ['AiHistory'],
    }),

    clearAiHistory: builder.mutation<ClearHistoryResponse, void>({
      query: () => ({
        url: '/ai/history',
        method: 'DELETE',
      }),
      invalidatesTags: ['AiHistory'],
    }),
  }),
});

export const {useLazyGetAiHistoryQuery, useClearAiHistoryMutation} = aiService;
