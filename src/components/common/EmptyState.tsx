/*************************************************
 * CineCircle
 * EmptyState.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { scale, moderateScale } from 'react-native-size-matters';
import Feather from 'react-native-vector-icons/Feather';
import { COLOR, FONT_SIZE, FONT_WEIGHT } from '../../configs';

type EmptyStateProps = {
  icon?: string;
  title: string;
  text?: string;
  action?: React.ReactNode;
};

const ICON_MAP: Record<string, string> = {
  '🎬': 'film',
  '💬': 'message-circle',
  '🔍': 'search',
  '🔖': 'bookmark',
  '✓': 'check-circle',
  '✳': 'film',
  '✍️': 'edit-3',
  '👥': 'users',
};

export function EmptyState({ icon = '✳', title, text, action }: EmptyStateProps) {
  const featherName = (icon ? ICON_MAP[icon] : null) ?? 'film';
  return (
    <View style={styles.container}>
      <View style={styles.iconWrapper}>
        <Feather name={featherName} size={moderateScale(28)} color={COLOR.textMuted} />
      </View>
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
  iconWrapper: {
    width: scale(56),
    height: scale(56),
    borderRadius: scale(28),
    backgroundColor: COLOR.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: scale(4),
  },
  title: {
    fontSize: FONT_SIZE.lg,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.semiBold,
    textAlign: 'center',
  },
  text: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    textAlign: 'center',
    lineHeight: FONT_SIZE.sm * 1.6,
  },
  actionWrapper: {
    marginTop: scale(8),
  },
});
