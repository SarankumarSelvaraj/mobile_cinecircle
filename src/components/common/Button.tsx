/*************************************************
 * CineCircle
 * Button.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import {scale, moderateScale} from 'react-native-size-matters';
import {COLOR, FONT_SIZE, FONT_WEIGHT} from '../../configs';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  textStyle,
  fullWidth = false,
  size = 'md',
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.75}
      style={[
        styles.base,
        styles[variant],
        styles[`size_${size}`],
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
      accessibilityRole="button"
      accessibilityState={{disabled: isDisabled}}>
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? COLOR.bg : COLOR.primary1}
          size="small"
        />
      ) : (
        <Text
          style={[
            styles.text,
            styles[`text_${variant}`],
            styles[`textSize_${size}`],
            textStyle,
          ]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: scale(10),
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: scale(6),
  },
  primary: {
    backgroundColor: COLOR.primary1,
  },
  secondary: {
    backgroundColor: COLOR.surfaceRaised,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLOR.border,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  danger: {
    backgroundColor: `${COLOR.error200}22`,
    borderWidth: 1,
    borderColor: COLOR.error200,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.5,
  },
  size_sm: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(7),
  },
  size_md: {
    paddingHorizontal: scale(16),
    paddingVertical: scale(11),
  },
  size_lg: {
    paddingHorizontal: scale(20),
    paddingVertical: scale(14),
  },
  text: {
    fontWeight: FONT_WEIGHT.semiBold,
  },
  text_primary: {
    color: COLOR.bg,
  },
  text_secondary: {
    color: COLOR.text,
  },
  text_outline: {
    color: COLOR.text,
  },
  text_ghost: {
    color: COLOR.primary1,
  },
  text_danger: {
    color: COLOR.error100,
  },
  textSize_sm: {fontSize: FONT_SIZE.sm},
  textSize_md: {fontSize: FONT_SIZE.md},
  textSize_lg: {fontSize: FONT_SIZE.lg},
});
