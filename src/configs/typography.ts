/*************************************************
 * CineCircle
 * typography.ts
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import { moderateScale } from 'react-native-size-matters';

export const FONT_SIZE = {
  xs: moderateScale(10),
  sm: moderateScale(12),
  md: moderateScale(14),
  lg: moderateScale(16),
  xl: moderateScale(18),
  xxl: moderateScale(22),
  xxxl: moderateScale(28),
  display: moderateScale(34),
} as const;

export const FONT_WEIGHT = {
  regular: '400' as const,
  medium: '500' as const,
  semiBold: '600' as const,
  bold: '700' as const,
  extraBold: '800' as const,
};

export const LINE_HEIGHT = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.8,
} as const;
