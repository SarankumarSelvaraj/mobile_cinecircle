/*************************************************
 * CineCircle
 * appSlice.ts
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {IProfile, IPost, IReview, IComment, IMovie} from '../../entities';

interface AppState {
  profile: IProfile;
  posts: IPost[];
  reviews: IReview[];
  postComments: Record<string, IComment[]>;
  watchlist: Record<string, 'want' | 'watched'>;
  watchlistIds: Record<string, string>;
  following: string[];
  catalogMovies: IMovie[];
  toast: string;
}

const defaultProfile: IProfile = {
  name: 'Maya Chen',
  handle: 'mayaseesmovies',
  bio: 'Currently watching my way through the Sight & Sound list.',
  avatar: 'MC',
  favoriteGenres: ['Drama', 'Sci-Fi'],
  languages: ['English', 'Korean'],
};

const initialState: AppState = {
  profile: defaultProfile,
  posts: [],
  reviews: [],
  postComments: {},
  watchlist: {},
  watchlistIds: {},
  following: [],
  catalogMovies: [],
  toast: '',
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setProfile: (state, action: PayloadAction<IProfile>) => {
      state.profile = action.payload;
    },
    setPosts: (state, action: PayloadAction<IPost[]>) => {
      state.posts = action.payload;
    },
    addPost: (state, action: PayloadAction<IPost>) => {
      state.posts = [action.payload, ...state.posts];
    },
    updatePost: (
      state,
      action: PayloadAction<{id: string; changes: Partial<IPost>}>,
    ) => {
      state.posts = state.posts.map(p =>
        p.id === action.payload.id ? {...p, ...action.payload.changes} : p,
      );
    },
    removePost: (state, action: PayloadAction<string>) => {
      state.posts = state.posts.filter(p => p.id !== action.payload);
    },
    setReviews: (state, action: PayloadAction<IReview[]>) => {
      state.reviews = action.payload;
    },
    addReview: (state, action: PayloadAction<IReview>) => {
      state.reviews = [action.payload, ...state.reviews];
    },
    updateReview: (
      state,
      action: PayloadAction<{id: string; changes: Partial<IReview>}>,
    ) => {
      state.reviews = state.reviews.map(r =>
        r.id === action.payload.id ? {...r, ...action.payload.changes} : r,
      );
    },
    removeReview: (state, action: PayloadAction<string>) => {
      state.reviews = state.reviews.filter(r => r.id !== action.payload);
    },
    setWatchlist: (
      state,
      action: PayloadAction<Record<string, 'want' | 'watched'>>,
    ) => {
      state.watchlist = action.payload;
    },
    setWatchlistItem: (
      state,
      action: PayloadAction<{id: string; status: 'want' | 'watched'}>,
    ) => {
      state.watchlist[action.payload.id] = action.payload.status;
    },
    removeWatchlistItem: (state, action: PayloadAction<string>) => {
      delete state.watchlist[action.payload];
    },
    setWatchlistIds: (
      state,
      action: PayloadAction<Record<string, string>>,
    ) => {
      state.watchlistIds = action.payload;
    },
    setWatchlistId: (
      state,
      action: PayloadAction<{movieId: string; itemId: string}>,
    ) => {
      state.watchlistIds[action.payload.movieId] = action.payload.itemId;
    },
    setFollowing: (state, action: PayloadAction<string[]>) => {
      state.following = action.payload;
    },
    addFollowing: (state, action: PayloadAction<string>) => {
      if (!state.following.includes(action.payload)) {
        state.following = [...state.following, action.payload];
      }
    },
    removeFollowing: (state, action: PayloadAction<string>) => {
      state.following = state.following.filter(h => h !== action.payload);
    },
    setCatalogMovies: (state, action: PayloadAction<IMovie[]>) => {
      state.catalogMovies = action.payload;
    },
    addCatalogMovie: (state, action: PayloadAction<IMovie>) => {
      if (!state.catalogMovies.some(m => m.id === action.payload.id)) {
        state.catalogMovies = [...state.catalogMovies, action.payload];
      }
    },
    setPostComments: (
      state,
      action: PayloadAction<{postId: string; comments: IComment[]}>,
    ) => {
      state.postComments[action.payload.postId] = action.payload.comments;
    },
    addComment: (
      state,
      action: PayloadAction<{postId: string; comment: IComment}>,
    ) => {
      const existing = state.postComments[action.payload.postId] ?? [];
      state.postComments[action.payload.postId] = [
        ...existing,
        action.payload.comment,
      ];
    },
    updateComment: (
      state,
      action: PayloadAction<{
        postId: string;
        commentId: string;
        body: string;
      }>,
    ) => {
      const comments = state.postComments[action.payload.postId] ?? [];
      state.postComments[action.payload.postId] = comments.map(c =>
        c.id === action.payload.commentId
          ? {...c, body: action.payload.body, text: action.payload.body}
          : c,
      );
    },
    removeComment: (
      state,
      action: PayloadAction<{postId: string; commentId: string}>,
    ) => {
      const comments = state.postComments[action.payload.postId] ?? [];
      state.postComments[action.payload.postId] = comments.filter(
        c => c.id !== action.payload.commentId,
      );
    },
    showToast: (state, action: PayloadAction<string>) => {
      state.toast = action.payload;
    },
    clearToast: state => {
      state.toast = '';
    },
  },
});

export const {
  setProfile,
  setPosts,
  addPost,
  updatePost,
  removePost,
  setReviews,
  addReview,
  updateReview,
  removeReview,
  setWatchlist,
  setWatchlistItem,
  removeWatchlistItem,
  setWatchlistIds,
  setWatchlistId,
  setFollowing,
  addFollowing,
  removeFollowing,
  setCatalogMovies,
  addCatalogMovie,
  setPostComments,
  addComment,
  updateComment,
  removeComment,
  showToast,
  clearToast,
} = appSlice.actions;

export default appSlice.reducer;
