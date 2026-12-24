/*************************************************
 * CineCircle
 * Avatar.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { scale, moderateScale } from 'react-native-size-matters';
import { COLOR, FONT_SIZE, FONT_WEIGHT } from '../../configs';

const hueColors = [
  { bg: '#5986a6', text: '#f5f5f7' },
  { bg: '#729576', text: '#f5f5f7' },
  { bg: '#d4a25b', text: '#101014' },
  { bg: '#00d950', text: '#0a1f10' },
  { bg: '#bd8f7a', text: '#101014' },
  { bg: '#ce994e', text: '#101014' },
];

type AvatarProps = {
  initials?: string;
  imageUrl?: string;
  size?: number;
  hue?: number;
};

export function Avatar({
  initials = 'CC',
  imageUrl,
  size = 36,
  hue = 0,
}: AvatarProps) {
  const colorSet = hueColors[Math.abs(hue) % hueColors.length];
  const fontSize = size * 0.38;

  if (imageUrl) {
    return (
      <Image
        source={{ uri: imageUrl }}
        style={[
          styles.base,
          {
            width: scale(size),
            height: scale(size),
            borderRadius: scale(size / 2),
          },
        ]}
        accessibilityRole="image"
      />
    );
  }

  return (
    <View
      style={[
        styles.base,
        {
          width: scale(size),
          height: scale(size),
          borderRadius: scale(size / 2),
          backgroundColor: colorSet.bg,
        },
      ]}>
      <Text
        style={[
          styles.initials,
          { fontSize: moderateScale(fontSize), color: colorSet.text },
        ]}>
        {initials.slice(0, 2).toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  initials: {
    fontWeight: FONT_WEIGHT.semiBold,
  },
});
