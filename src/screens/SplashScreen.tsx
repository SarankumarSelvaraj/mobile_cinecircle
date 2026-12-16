/*************************************************
 * CineCircle
 * SplashScreen.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React from 'react';
import {View, Text, StyleSheet, ActivityIndicator} from 'react-native';
import {scale, moderateScale} from 'react-native-size-matters';
import {COLOR, FONT_SIZE, FONT_WEIGHT} from '../configs';

export function SplashScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.brand}>
        <Text style={styles.brandMark}>🎬</Text>
        <Text style={styles.brandName}>
          cine<Text style={styles.brandAccent}>circle</Text>
        </Text>
      </View>
      <Text style={styles.tagline}>Discover Movies. Share Stories.</Text>
      <ActivityIndicator
        style={styles.loader}
        color={COLOR.primary1}
        size="small"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLOR.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(12),
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
  },
  brandMark: {
    fontSize: moderateScale(32),
  },
  brandName: {
    fontSize: moderateScale(28),
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.extraBold,
    letterSpacing: -0.5,
  },
  brandAccent: {
    color: COLOR.primary1,
  },
  tagline: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    letterSpacing: 0.5,
  },
  loader: {
    marginTop: scale(24),
  },
});
