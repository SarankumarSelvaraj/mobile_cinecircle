/*************************************************
 * CineCircle
 * MovieCard.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { scale, moderateScale } from 'react-native-size-matters';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLOR, FONT_SIZE, FONT_WEIGHT } from '../../configs';
import { IMovie } from '../../entities';
import { getPosterUrl, truncateText } from '../../utils/helpers';
import { RatingDisplay } from '../common/Rating';
import { MainStackParamList } from '../../navigations/navigationParamsList';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - scale(16) * 2 - scale(12)) / 2;

type MovieCardProps = {
  movie: IMovie;
  onWatchlistToggle?: () => void;
  watchlistStatus?: 'want' | 'watched' | null;
};

export function MovieCard({
  movie,
  onWatchlistToggle,
  watchlistStatus,
}: MovieCardProps) {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const [imageError, setImageError] = useState(false);
  const posterUrl = getPosterUrl(movie.posterPath, 'w342');

  const handlePress = () => {
    // providerMovieId from OMDb is a string like "tt0111161".
    // Seed movies use a slug id — no valid provider ID in that case.
    const imdbId =
      typeof movie.providerMovieId === 'string' &&
        /^tt\d+$/.test(movie.providerMovieId)
        ? movie.providerMovieId
        : undefined;

    navigation.navigate('MovieDetail', {
      movieId: movie.id,
      providerMovieId: imdbId,
    });
  };

  const render_poster = () => {
    if (posterUrl && !imageError) {
      return (
        <Image
          source={{ uri: posterUrl }}
          style={styles.poster}
          resizeMode="cover"
          onError={() => setImageError(true)}
          accessibilityLabel={`${movie.title} poster`}
        />
      );
    }
    return (
      <View
        style={[
          styles.poster,
          styles.posterFallback,
          { backgroundColor: movie.accent },
        ]}>
        <Text style={styles.posterFallbackText}>
          {movie.title.slice(0, 2).toUpperCase()}
        </Text>
        <Text style={styles.posterFallbackYear}>{movie.year}</Text>
      </View>
    );
  };

  const render_watchlist_badge = () => {
    if (!watchlistStatus) return null;
    return (
      <View
        style={[
          styles.badge,
          watchlistStatus === 'watched' ? styles.badgeWatched : styles.badgeWant,
        ]}>
        <Text style={styles.badgeText}>
          {watchlistStatus === 'watched' ? '✓' : '⊕'}
        </Text>
      </View>
    );
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.85}
      style={styles.container}
      accessibilityRole="button"
      accessibilityLabel={`${movie.title}, ${movie.year}`}>
      <View style={styles.posterContainer}>
        {render_poster()}
        {render_watchlist_badge()}
        {onWatchlistToggle && (
          <TouchableOpacity
            onPress={onWatchlistToggle}
            style={styles.watchlistButton}
            hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
            accessibilityLabel={
              watchlistStatus ? 'Remove from watchlist' : 'Add to watchlist'
            }>
            <Text style={styles.watchlistIcon}>
              {watchlistStatus ? '🔖' : '＋'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {movie.title}
        </Text>
        <Text style={styles.year}>{movie.year}</Text>
        {movie.rating > 0 && (
          <RatingDisplay value={movie.rating} small />
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    gap: scale(6),
  },
  posterContainer: {
    position: 'relative',
    borderRadius: scale(12),
    overflow: 'hidden',
  },
  poster: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.5,
    borderRadius: scale(12),
  },
  posterFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(4),
  },
  posterFallbackText: {
    fontSize: moderateScale(28),
    color: COLOR.white,
    fontWeight: FONT_WEIGHT.bold,
    opacity: 0.8,
  },
  posterFallbackYear: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.white,
    opacity: 0.6,
  },
  badge: {
    position: 'absolute',
    top: scale(8),
    left: scale(8),
    width: scale(22),
    height: scale(22),
    borderRadius: scale(11),
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeWatched: {
    backgroundColor: COLOR.success200,
  },
  badgeWant: {
    backgroundColor: COLOR.primary1,
  },
  badgeText: {
    color: COLOR.white,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
  },
  watchlistButton: {
    position: 'absolute',
    top: scale(8),
    right: scale(8),
    width: scale(28),
    height: scale(28),
    borderRadius: scale(14),
    backgroundColor: `${COLOR.black}80`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  watchlistIcon: {
    fontSize: FONT_SIZE.md,
    color: COLOR.white,
  },
  info: {
    gap: scale(2),
  },
  title: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.semiBold,
    lineHeight: FONT_SIZE.sm * 1.3,
  },
  year: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.textMuted,
  },
});
