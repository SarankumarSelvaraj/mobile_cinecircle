/*************************************************
 * CineCircle
 * constants.ts
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

export const WATCHLIST_STATUS = {
  wantToWatch: 'WANT_TO_WATCH',
  watched: 'WATCHED',
} as const;

export const USER_ROLE = {
  user: 'USER',
  admin: 'ADMIN',
} as const;

export const RATING_MIN = 0.5;
export const RATING_MAX = 5.0;
export const RATING_STEP = 0.5;

export const PAGINATION = {
  defaultLimit: 20,
  maxLimit: 50,
} as const;

export const GENRE_IDS: Record<string, number> = {
  Drama: 18,
  Romance: 10749,
  'Sci-Fi': 878,
  Comedy: 35,
  Thriller: 53,
  Action: 28,
  Mystery: 9648,
  Adventure: 12,
  Documentary: 99,
  Animation: 16,
  Horror: 27,
};

export const GENRE_NAMES: Record<number, string> = Object.fromEntries(
  Object.entries(GENRE_IDS).map(([name, id]) => [id, name]),
);

export const LANGUAGE_CODES: Record<string, string> = {
  English: 'en',
  Tamil: 'ta',
  Telugu: 'te',
  Hindi: 'hi',
  Malayalam: 'ml',
  Korean: 'ko',
  Japanese: 'ja',
  French: 'fr',
  Spanish: 'es',
};

export const LANGUAGE_NAMES: Record<string, string> = Object.fromEntries(
  Object.entries(LANGUAGE_CODES).map(([name, code]) => [code, name]),
);

export const GENRES = [
  'All films',
  'Drama',
  'Romance',
  'Sci-Fi',
  'Comedy',
  'Thriller',
  'Action',
  'Mystery',
  'Adventure',
  'Animation',
];

export const LANGUAGES = [
  'All languages',
  'English',
  'Japanese',
  'Tamil',
  'Telugu',
  'Hindi',
  'Korean',
  'French',
  'Malayalam',
];
