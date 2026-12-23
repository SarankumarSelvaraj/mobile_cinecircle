/*************************************************
 * CineCircle
 * MovieDetailScreen.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { scale, moderateScale } from 'react-native-size-matters';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { MainStackParamList } from '../../navigations/navigationParamsList';
import { COLOR, FONT_SIZE, FONT_WEIGHT } from '../../configs';
import { IMovie, IReview } from '../../entities';
import { Avatar } from '../../components/common/Avatar';
import { RatingDisplay } from '../../components/common/Rating';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { useAppSelector, useAppDispatch, useToast } from '../../hooks';
import { useGetMovieByProviderIdQuery, useGetMovieReviewsQuery } from '../../redux/services/moviesService';
import {
  useAddToWatchlistMutation,
  useUpdateWatchlistItemMutation,
  useRemoveFromWatchlistMutation,
} from '../../redux/services/socialService';
import { setWatchlistItem, removeWatchlistItem, setWatchlistId } from '../../redux/slices/appSlice';
import { transformApiMovie, getPosterUrl, getBackdropUrl, formatRelativeTime } from '../../utils/helpers';
import { movies as seedMovies, seedReviews } from '../../utils/storeData';

const { width } = Dimensions.get('window');

type Props = NativeStackScreenProps<MainStackParamList, 'MovieDetail'>;

export function MovieDetailScreen({ route, navigation }: Props) {
  const { movieId, providerMovieId } = route.params;
  const dispatch = useAppDispatch();
  const { showSuccess } = useToast();

  const watchlist = useAppSelector(state => state.app.watchlist);
  const reviews = useAppSelector(state => state.app.reviews);

  const [spoilerVisible, setSpoilerVisible] = useState<Record<string, boolean>>({});

  // Try to find movie in seed data first
  const seedMovie = seedMovies.find(m => m.id === movieId);

  // providerMovieId is an IMDb ID string like "tt0111161" for OMDb-sourced movies.
  const validImdbId =
    typeof providerMovieId === 'string' && /^tt\d+$/.test(providerMovieId)
      ? providerMovieId
      : null;

  // Numeric form for endpoints that need an integer (watchlist, write-review).
  // "tt0111161" → 111161
  const numericProviderMovieId = validImdbId
    ? parseInt(validImdbId.replace('tt', ''), 10)
    : null;

  const { data: movieData, isLoading: movieLoading } = useGetMovieByProviderIdQuery(
    validImdbId ?? '',
    { skip: !validImdbId || !!seedMovie },
  );

  const movie: IMovie | null = seedMovie ??
    (movieData?.data ? transformApiMovie(movieData.data) : null);

  // Reviews are keyed by numeric providerMovieId on the backend (same value used when creating).
  const reviewQueryId = numericProviderMovieId ? String(numericProviderMovieId) : '';
  const { data: reviewsData, isLoading: reviewsLoading } = useGetMovieReviewsQuery(
    reviewQueryId,
    { skip: !reviewQueryId },
  );

  // Reviews from the API are already filtered for this movie — use them directly.
  // Also prepend any review the user just wrote in this session (held in Redux)
  // so it appears immediately without waiting for a refetch.
  const localReviews: IReview[] = reviews
    .filter(r => r.movieId === movieId)
    .map(r => ({
      ...r,
      user: (r.userId as any)?.displayName ?? r.user ?? '',
      handle: (r.userId as any)?.username ?? r.handle ?? '',
      avatar: (r.userId as any)?.avatarUrl ?? r.avatar ?? '',
    }));

  const apiReviews: IReview[] = (reviewsData?.data ?? []).map((r: any) => ({
    _id: String(r._id ?? r.id),
    id: String(r._id ?? r.id),
    userId: r.userId,
    movieId,
    providerMovieId: r.providerMovieId ?? 0,
    rating: r.rating,
    title: r.title ?? '',
    body: r.body,
    containsSpoilers: r.containsSpoilers ?? false,
    spoiler: r.containsSpoilers ?? false,
    createdAt: r.createdAt ?? '',
    updatedAt: r.updatedAt ?? '',
    user: (r.userId as any)?.displayName ?? r.user ?? 'Anonymous',
    handle: (r.userId as any)?.username ?? r.handle ?? '',
    avatar: (r.userId as any)?.avatarUrl ?? r.avatar ?? '',
  }));

  // De-duplicate: local session reviews take precedence; skip API entries with the same _id.
  const localIds = new Set(localReviews.map(r => r._id));
  const movieReviews: IReview[] = [
    ...localReviews,
    ...apiReviews.filter(r => !localIds.has(r._id)),
  ];

  const watchlistStatus = movie ? watchlist[movie.id] : undefined;
  const watchlistIds = useAppSelector(state => state.app.watchlistIds);
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);

  const [addToWatchlist] = useAddToWatchlistMutation();
  const [updateWatchlistItem] = useUpdateWatchlistItemMutation();
  const [removeFromWatchlist] = useRemoveFromWatchlistMutation();

  const handleWatchlistToggle = async () => {
    if (!movie || !numericProviderMovieId) return;
    if (watchlistStatus) {
      const itemId = watchlistIds[movie.id];
      if (itemId) {
        try {
          await removeFromWatchlist(itemId).unwrap();
        } catch { }
      }
      dispatch(removeWatchlistItem(movie.id));
      showSuccess('Removed from watchlist');
    } else {
      try {
        const result = await addToWatchlist({
          providerMovieId: numericProviderMovieId,
          status: 'WANT_TO_WATCH',
        }).unwrap();
        if (result?.data?._id) {
          dispatch(setWatchlistId({ movieId: movie.id, itemId: result.data._id }));
        }
      } catch { }
      dispatch(setWatchlistItem({ id: movie.id, status: 'want' }));
      showSuccess('Added to your watchlist');
    }
  };

  const handleMarkWatched = async () => {
    if (!movie || !numericProviderMovieId) return;
    const itemId = watchlistIds[movie.id];
    if (itemId) {
      try {
        await updateWatchlistItem({ itemId, status: 'WATCHED' }).unwrap();
      } catch { }
    } else {
      try {
        const result = await addToWatchlist({
          providerMovieId: numericProviderMovieId,
          status: 'WATCHED',
        }).unwrap();
        if (result?.data?._id) {
          dispatch(setWatchlistId({ movieId: movie.id, itemId: result.data._id }));
        }
      } catch { }
    }
    dispatch(setWatchlistItem({ id: movie.id, status: 'watched' }));
    showSuccess('Marked as watched');
  };


  if (movieLoading && !seedMovie) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={COLOR.primary1} size="large" />
      </View>
    );
  }

  if (!movie) {
    return (
      <SafeAreaView style={styles.safe}>
        <EmptyState icon="🔍" title="Movie not found" text="We couldn't find this film." />
      </SafeAreaView>
    );
  }

  const posterUrl = getPosterUrl(movie.posterPath, 'w500');
  const backdropUrl = getBackdropUrl(movie.backdropPath, 'w780');

  const render_backdrop = () => (
    <View style={styles.backdrop}>
      {backdropUrl || posterUrl ? (
        <Image
          source={{ uri: backdropUrl || posterUrl }}
          style={styles.backdropImage}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.backdropImage, { backgroundColor: movie.accent }]} />
      )}
      <LinearGradient
        colors={['transparent', COLOR.bg]}
        style={styles.backdropGradient}
      />
    </View>
  );

  const render_hero = () => (
    <View style={styles.hero}>
      <View style={styles.posterWrapper}>
        {posterUrl ? (
          <Image
            source={{ uri: posterUrl }}
            style={styles.poster}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.poster, { backgroundColor: movie.accent }]}>
            <Text style={styles.posterFallback}>
              {movie.title.slice(0, 2).toUpperCase()}
            </Text>
          </View>
        )}
      </View>
      <View style={styles.heroInfo}>
        <Text style={styles.title}>{movie.title}</Text>
        {movie.year && <Text style={styles.year}>{movie.year}</Text>}
        <View style={styles.metaRow}>
          {movie.runtimeDisplay && (
            <Text style={styles.metaItem}>{movie.runtimeDisplay}</Text>
          )}
          {movie.genres.length > 0 && (
            <Text style={styles.metaItem}>
              {movie.genres.slice(0, 2).join(' · ')}
            </Text>
          )}
        </View>
        {movie.rating > 0 && <RatingDisplay value={movie.rating} />}
      </View>
    </View>
  );

  const render_actions = () => (
    <View style={styles.actions}>
      <Button
        title={
          watchlistStatus === 'watched'
            ? '✓ Watched'
            : watchlistStatus
              ? '🔖 In watchlist'
              : '+ Want to watch'
        }
        onPress={handleWatchlistToggle}
        variant={watchlistStatus ? 'secondary' : 'primary'}
        style={styles.actionButton}
      />
      {watchlistStatus !== 'watched' && (
        <Button
          title="Mark watched"
          onPress={handleMarkWatched}
          variant="outline"
          style={styles.actionButton}
        />
      )}
      <Button
        title="Write a review"
        onPress={() =>
          navigation.navigate('WriteReview', {
            movieId: movie.id,
            providerMovieId: numericProviderMovieId ?? 0,
          })
        }
        variant="outline"
        style={styles.actionButton}
      />
      <Button
        title="✦ Ask AI"
        onPress={() =>
          navigation.navigate('AiChat', {
            movieContext: {
              title: movie.title,
              year: movie.year,
              genres: movie.genres,
              director: movie.director,
              overview: movie.overview,
            },
          })
        }
        variant="outline"
        style={styles.actionButton}
      />
    </View>
  );

  const render_overview = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Overview</Text>
      <Text style={styles.overview}>{movie.overview}</Text>
      {movie.director && movie.director !== 'Unknown' && (
        <Text style={styles.director}>Directed by {movie.director}</Text>
      )}
    </View>
  );

  const render_review = (review: IReview) => {
    const isSpoiler = review.spoiler || review.containsSpoilers;
    const isVisible = spoilerVisible[review.id];
    const isUrl = review.avatar?.startsWith('http');
    const initials = review.user
      ? review.user.split(' ').map((w: string) => w[0] ?? '').join('').slice(0, 2).toUpperCase()
      : review.handle.slice(0, 2).toUpperCase();
    const timeLabel = review.createdAt ? formatRelativeTime(review.createdAt) : '';

    return (
      <View key={review.id} style={styles.reviewCard}>
        <View style={styles.reviewHeader}>
          <Avatar
            initials={initials}
            imageUrl={isUrl ? review.avatar : undefined}
            hue={review.handle.length % 6}
            size={28}
          />
          <View style={styles.reviewMeta}>
            <Text style={styles.reviewUser}>{review.user || review.handle}</Text>
            <Text style={styles.reviewHandle}>
              @{review.handle}{timeLabel ? `  ·  ${timeLabel}` : ''}
            </Text>
          </View>
          <RatingDisplay value={review.rating} small />
        </View>
        {review.title ? (
          <Text style={styles.reviewTitle}>{review.title}</Text>
        ) : null}
        {isSpoiler && !isVisible ? (
          <TouchableOpacity
            onPress={() =>
              setSpoilerVisible(v => ({ ...v, [review.id]: true }))
            }
            style={styles.spoilerButton}>
            <Text style={styles.spoilerButtonText}>
              ⚠️ Contains spoilers — tap to reveal
            </Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.reviewBody}>{review.body}</Text>
        )}
      </View>
    );
  };

  const render_reviews = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          Reviews{movieReviews.length > 0 ? ` (${movieReviews.length})` : ''}
        </Text>
      </View>
      {reviewsLoading ? (
        <ActivityIndicator color={COLOR.primary1} />
      ) : movieReviews.length > 0 ? (
        movieReviews.map(render_review)
      ) : (
        <EmptyState
          icon="✍️"
          title="No reviews yet"
          text="Be the first to share your thoughts."
        />
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        {render_backdrop()}
        {render_hero()}
        {render_actions()}
        {render_overview()}
        {render_reviews()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLOR.bg,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLOR.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingBottom: scale(40),
  },
  backdrop: {
    height: scale(220),
    position: 'relative',
  },
  backdropImage: {
    width: '100%',
    height: '100%',
  },
  backdropGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: scale(120),
  },
  hero: {
    flexDirection: 'row',
    paddingHorizontal: scale(16),
    marginTop: scale(-60),
    gap: scale(14),
    alignItems: 'flex-end',
  },
  posterWrapper: {
    shadowColor: COLOR.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  poster: {
    width: scale(100),
    height: scale(150),
    borderRadius: scale(10),
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterFallback: {
    fontSize: moderateScale(24),
    color: COLOR.white,
    fontWeight: FONT_WEIGHT.bold,
    opacity: 0.8,
  },
  heroInfo: {
    flex: 1,
    paddingBottom: scale(4),
    gap: scale(4),
  },
  title: {
    fontSize: FONT_SIZE.xl,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.extraBold,
    letterSpacing: -0.3,
  },
  year: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(6),
  },
  metaItem: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.textMuted,
    backgroundColor: COLOR.surface,
    paddingHorizontal: scale(8),
    paddingVertical: scale(2),
    borderRadius: scale(10),
    borderWidth: 1,
    borderColor: COLOR.border,
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: scale(16),
    paddingTop: scale(16),
    gap: scale(8),
    flexWrap: 'wrap',
  },
  actionButton: {
    flex: 1,
    minWidth: scale(100),
  },
  section: {
    paddingHorizontal: scale(16),
    paddingTop: scale(24),
    gap: scale(12),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.bold,
  },
  overview: {
    fontSize: FONT_SIZE.md,
    color: COLOR.textMuted,
    lineHeight: FONT_SIZE.md * 1.65,
  },
  director: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    fontStyle: 'italic',
  },
  reviewCard: {
    backgroundColor: COLOR.surface,
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: COLOR.border,
    padding: scale(14),
    gap: scale(8),
  },
  reviewHeader: {
    flexDirection: 'row',
    gap: scale(10),
    alignItems: 'center',
  },
  reviewMeta: {
    flex: 1,
  },
  reviewUser: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  reviewHandle: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.textMuted,
  },
  reviewTitle: {
    fontSize: FONT_SIZE.md,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  reviewBody: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    lineHeight: FONT_SIZE.sm * 1.6,
  },
  spoilerButton: {
    backgroundColor: `${COLOR.warning100}22`,
    borderWidth: 1,
    borderColor: COLOR.warning100,
    borderRadius: scale(8),
    padding: scale(10),
    alignItems: 'center',
  },
  spoilerButtonText: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.warning100,
    fontWeight: FONT_WEIGHT.medium,
  },
});
