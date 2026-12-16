/*************************************************
 * CineCircle
 * colors.ts
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

export const COLOR = {
  // Base colors
  white: '#FFFFFF',
  black: '#000000',

  // Primary accent — electric violet
  primary1: '#a78bfa',
  primary2: '#8b5cf6',

  // Background layers
  bg: '#101014',
  surface: '#191920',
  surfaceRaised: '#22222b',
  border: '#30303a',

  // Text
  text: '#f5f5f7',
  textMuted: '#a3a3ad',

  // Grey scale
  grey50: '#fafafa',
  grey100: '#f5f5f7',
  grey200: '#e5e5ea',
  grey300: '#d1d1d6',
  grey400: '#c7c7cc',
  grey500: '#aeaeb2',
  grey600: '#8e8e93',
  grey700: '#636366',
  grey800: '#48484a',
  grey900: '#3a3a3c',

  // Status
  error100: '#f87171',
  error200: '#ef4444',
  success100: '#4ade80',
  success200: '#22c55e',
  warning100: '#fbbf24',
  warning200: '#f59e0b',

  // Secondary palette (movie poster accents)
  secondary1: '#729576',
  secondary2: '#d4a25b',
  secondary3: '#5986a6',
  secondary4: '#bd8f7a',
  secondary5: '#ce994e',
  secondary6: '#684e45',
  secondary7: '#ad8560',
  secondary8: '#51616a',

  // Accent movie colors
  accent1: '#d18b65',
  accent2: '#425b62',

  // Semantic
  online: '#4ade80',
  offline: '#8e8e93',

  // Rating star gold
  star: '#fbbf24',

  // Tab bar
  tabActive: '#a78bfa',
  tabInactive: '#636366',
} as const;

export type ColorKey = keyof typeof COLOR;
