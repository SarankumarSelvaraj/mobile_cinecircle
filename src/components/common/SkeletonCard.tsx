/*************************************************
 * CineCircle
 * SkeletonCard.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React, {useEffect, useRef} from 'react';
import {View, StyleSheet, Animated} from 'react-native';
import {scale} from 'react-native-size-matters';
import {COLOR} from '../../configs';

type SkeletonProps = {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: object;
};

export function Skeleton({
  width = '100%',
  height = 16,
  borderRadius = 6,
  style,
}: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: COLOR.surfaceRaised,
          opacity,
        },
        style,
      ]}
    />
  );
}

export function MovieCardSkeleton() {
  return (
    <View style={styles.card}>
      <Skeleton height={scale(180)} borderRadius={scale(12)} />
      <View style={styles.cardBody}>
        <Skeleton height={14} width="80%" />
        <Skeleton height={12} width="50%" />
      </View>
    </View>
  );
}

export function PostCardSkeleton() {
  return (
    <View style={styles.post}>
      <View style={styles.postHeader}>
        <Skeleton width={scale(36)} height={scale(36)} borderRadius={scale(18)} />
        <View style={styles.postMeta}>
          <Skeleton height={14} width="50%" />
          <Skeleton height={12} width="30%" />
        </View>
      </View>
      <Skeleton height={14} />
      <Skeleton height={14} width="90%" />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: scale(8),
    flex: 1,
  },
  cardBody: {
    gap: scale(4),
  },
  post: {
    gap: scale(10),
    padding: scale(16),
    backgroundColor: COLOR.surface,
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: COLOR.border,
  },
  postHeader: {
    flexDirection: 'row',
    gap: scale(10),
    alignItems: 'center',
  },
  postMeta: {
    gap: scale(4),
    flex: 1,
  },
});
