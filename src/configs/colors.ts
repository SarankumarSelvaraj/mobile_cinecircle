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

  // Primary accent — green (matches web --accent / --accent-bright)
  primary1: '#00d950',
  primary2: '#20e767',

  // Background layers (matches web --bg / --surface / --surface-2 / --surface-3)
  bg: '#12171b',
  surface: '#191f23',
  surfaceRaised: '#20282d',
  surfaceHigh: '#2a343a',
  border: '#2b353a',

  // Text (matches web --text / --muted / --dim)
  text: '#f3f5f3',
  textMuted: '#a7b0b3',
  textDim: '#778287',

  // Grey scale
  grey50: '#fafafa',
  grey100: '#f3f5f3',
  grey200: '#e5e5ea',
  grey300: '#d1d1d6',
  grey400: '#c7c7cc',
  grey500: '#aeaeb2',
  grey600: '#8e8e93',
  grey700: '#636366',
  grey800: '#48484a',
  grey900: '#3a3a3c',

  // Status
  error100: '#ffd1ce',
  error200: '#e98d8a',
  success100: '#70f593',
  success200: '#00d950',
  warning100: '#f0c56a',
  warning200: '#d4a444',

  // Secondary palette (movie poster accents — kept from original)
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
  online: '#00d950',
  offline: '#778287',

  // Rating star warm gold (matches web --warm)
  star: '#f0c56a',

  // Tab bar
  tabActive: '#00d950',
  tabInactive: '#778287',

  // Accent bright (for hover / links — matches web --accent-bright)
  accentBright: '#70f593',
} as const;

export type ColorKey = keyof typeof COLOR;
