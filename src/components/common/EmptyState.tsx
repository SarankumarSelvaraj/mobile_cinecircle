/*************************************************
 * CineCircle
 * EmptyState.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {scale, moderateScale} from 'react-native-size-matters';
import {COLOR, FONT_SIZE, FONT_WEIGHT} from '../../configs';

type EmptyStateProps = {
  icon?: string;
  title: string;
  text?: string;
  action?: React.ReactNode;
};

export function EmptyState({icon = '✳', title, text, action}: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.title}>{title}</Text>
      {text && <Text style={styles.text}>{text}</Text>}
      {action && <View style={styles.actionWrapper}>{action}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: scale(48),
    paddingHorizontal: scale(24),
    gap: scale(8),
  },
  icon: {
    fontSize: moderateScale(32),
    marginBottom: scale(4),
  },
  title: {
    fontSize: FONT_SIZE.lg,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.semiBold,
    textAlign: 'center',
  },
  text: {
    fontSize: FONT_SIZE.md,
    color: COLOR.textMuted,
    textAlign: 'center',
    lineHeight: FONT_SIZE.md * 1.5,
  },
  actionWrapper: {
    marginTop: scale(8),
  },
});
