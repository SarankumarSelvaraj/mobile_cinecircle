/*************************************************
 * CineCircle
 * TrendingScreen.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { scale, moderateScale } from 'react-native-size-matters';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { COLOR, FONT_SIZE, FONT_WEIGHT } from '../../configs';
import { IMovie } from '../../entities';
import { MovieCard } from '../../components/movie/MovieCard';
import { EmptyState } from '../../components/common/EmptyState';
import { MovieCardSkeleton } from '../../components/common/SkeletonCard';
import { RatingDisplay } from '../../components/common/Rating';
import { useGetTrendingMoviesQuery } from '../../redux/services/moviesService';
import { transformApiMovie, getPosterUrl, getBackdropUrl, truncateText } from '../../utils/helpers';
import { movies as seedMovies } from '../../utils/storeData';
import { MainStackParamList } from '../../navigations/navigationParamsList';

const { width } = Dimensions.get('window');

export function TrendingScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { data, isLoading, error, refetch } = useGetTrendingMoviesQuery();
  const [refreshing, setRefreshing] = useState(false);

  const trendingMovies: IMovie[] = data?.data && data.data.length > 0
    ? data.data.map(transformApiMovie)
    : seedMovies.slice(0, 8);

  const featured = trendingMovies[0];
  const rest = trendingMovies.slice(1, 9);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const render_featured = () => {
    if (!featured) return null;
    const backdropUrl = getBackdropUrl(featured.backdropPath, 'w780');
    const posterUrl = getPosterUrl(featured.posterPath, 'w342');

    return (
      <TouchableOpacity
        onPress={() => {
          const imdbId =
            typeof featured.providerMovieId === 'string' &&
              /^tt\d+$/.test(featured.providerMovieId)
              ? featured.providerMovieId
              : undefined;
          navigation.navigate('MovieDetail', {
            movieId: featured.id,
            providerMovieId: imdbId,
          });
        }}
        activeOpacity={0.9}
        style={styles.featured}>
        {backdropUrl || posterUrl ? (
          <Image
            source={{ uri: backdropUrl || posterUrl }}
            style={styles.featuredImage}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[styles.featuredImage, { backgroundColor: featured.accent }]}
          />
        )}
        <LinearGradient
          colors={['transparent', `${COLOR.bg}ee`, COLOR.bg]}
          style={styles.featuredGradient}>
          <View style={styles.featuredBadge}>
            <Feather name="trending-up" size={moderateScale(11)} color={COLOR.primary1} />
            <Text style={styles.featuredBadgeText}>TRENDING NOW</Text>
          </View>
          <Text style={styles.featuredTitle}>{featured.title}</Text>
          <Text style={styles.featuredOverview} numberOfLines={2}>
            {truncateText(featured.overview ?? '', 120)}
          </Text>
          <View style={styles.featuredMeta}>
            <RatingDisplay value={featured.rating} small />
            <Text style={styles.featuredMetaDot}>·</Text>
            <Text style={styles.featuredMetaText}>{featured.year}</Text>
            {featured.genres.length > 0 && (
              <>
                <Text style={styles.featuredMetaDot}>·</Text>
                <Text style={styles.featuredMetaText}>
                  {featured.genres.slice(0, 2).join(' / ')}
                </Text>
              </>
            )}
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  const render_grid_heading = () => (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>Rising in your circle</Text>
      <View style={styles.liveIndicator}>
        <View style={styles.liveDot} />
        <Text style={styles.liveText}>UPDATED TODAY</Text>
      </View>
    </View>
  );

  const render_grid = () => {
    if (isLoading) {
      return (
        <View style={styles.grid}>
          {[1, 2, 3, 4].map(k => (
            <MovieCardSkeleton key={k} />
          ))}
        </View>
      );
    }

    if (!rest.length) {
      return (
        <EmptyState
          icon="🎬"
          title="Nothing trending yet"
          text="Check back soon for films your circle is talking about."
        />
      );
    }

    return (
      <View style={styles.grid}>
        {rest.map(movie => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <FlatList
        data={[]}
        renderItem={null}
        keyExtractor={() => 'list'}
        ListHeaderComponent={
          <View>
            {render_featured()}
            <View style={styles.content}>
              {render_grid_heading()}
              {render_grid()}
            </View>
          </View>
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLOR.primary1}
            colors={[COLOR.primary1]}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLOR.bg,
  },
  scroll: {
    paddingBottom: scale(32),
  },
  featured: {
    width,
    height: scale(300),
    position: 'relative',
  },
  featuredImage: {
    width: '100%',
    height: '100%',
  },
  featuredGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: scale(16),
    gap: scale(6),
  },
  featuredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
  },
  featuredBadgeText: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.primary1,
    fontWeight: FONT_WEIGHT.semiBold,
    letterSpacing: 0.5,
  },
  featuredTitle: {
    fontSize: FONT_SIZE.xxl,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.extraBold,
    letterSpacing: -0.3,
  },
  featuredOverview: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    lineHeight: FONT_SIZE.sm * 1.5,
  },
  featuredMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    flexWrap: 'wrap',
  },
  featuredMetaDot: {
    color: COLOR.textMuted,
    fontSize: FONT_SIZE.sm,
  },
  featuredMetaText: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
  },
  content: {
    paddingHorizontal: scale(16),
    gap: scale(14),
    marginTop: scale(16),
  },
  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: FONT_SIZE.xl,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.bold,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
  },
  liveDot: {
    width: scale(6),
    height: scale(6),
    borderRadius: scale(3),
    backgroundColor: COLOR.success200,
  },
  liveText: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.textMuted,
    letterSpacing: 0.5,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(12),
  },
});
