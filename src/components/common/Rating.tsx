/*************************************************
 * CineCircle
 * Rating.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {scale, moderateScale} from 'react-native-size-matters';
import {COLOR, FONT_SIZE, FONT_WEIGHT} from '../../configs';
import {RATING_MAX, RATING_MIN, RATING_STEP} from '../../utils/constants';

type RatingDisplayProps = {
  value: number;
  small?: boolean;
};

export function RatingDisplay({value, small = false}: RatingDisplayProps) {
  const starSize = small ? FONT_SIZE.sm : FONT_SIZE.md;
  const stars = Math.round(value * 2) / 2;

  const renderStar = (index: number) => {
    const filled = stars >= index + 1;
    const half = !filled && stars >= index + 0.5;
    return (
      <Text
        key={index}
        style={[styles.star, {fontSize: starSize}, filled && styles.starFilled, half && styles.starHalf]}>
        {filled ? '★' : half ? '⭐' : '☆'}
      </Text>
    );
  };

  return (
    <View style={styles.row}>
      <View style={styles.stars}>
        {[0, 1, 2, 3, 4].map(renderStar)}
      </View>
      {!small && (
        <Text style={styles.value}>{value.toFixed(1)}</Text>
      )}
    </View>
  );
}

type RatingInputProps = {
  value: number;
  onChange: (value: number) => void;
};

export function RatingInput({value, onChange}: RatingInputProps) {
  const steps: number[] = [];
  for (let v = RATING_MIN; v <= RATING_MAX; v += RATING_STEP) {
    steps.push(Math.round(v * 10) / 10);
  }

  return (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>Your rating</Text>
      <View style={styles.inputRow}>
        {steps.map(step => (
          <TouchableOpacity
            key={step}
            onPress={() => onChange(step)}
            style={[styles.stepButton, value === step && styles.stepSelected]}
            accessibilityLabel={`${step} stars`}>
            <Text
              style={[
                styles.stepText,
                value === step && styles.stepTextSelected,
              ]}>
              {step % 1 === 0 ? `${step}★` : `${step}`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.selectedValue}>
        {value > 0 ? `${value} / 5` : 'Tap to rate'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
  },
  stars: {
    flexDirection: 'row',
    gap: 1,
  },
  star: {
    color: COLOR.textMuted,
  },
  starFilled: {
    color: COLOR.star,
  },
  starHalf: {
    color: COLOR.star,
  },
  value: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    fontWeight: FONT_WEIGHT.medium,
  },
  inputContainer: {
    gap: scale(8),
  },
  inputLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    fontWeight: FONT_WEIGHT.medium,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(6),
  },
  stepButton: {
    paddingHorizontal: scale(10),
    paddingVertical: scale(6),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: COLOR.border,
    backgroundColor: COLOR.surface,
  },
  stepSelected: {
    borderColor: COLOR.primary1,
    backgroundColor: `${COLOR.primary1}22`,
  },
  stepText: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    fontWeight: FONT_WEIGHT.medium,
  },
  stepTextSelected: {
    color: COLOR.primary1,
    fontWeight: FONT_WEIGHT.bold,
  },
  selectedValue: {
    fontSize: FONT_SIZE.md,
    color: COLOR.primary1,
    fontWeight: FONT_WEIGHT.semiBold,
    textAlign: 'center',
  },
});
