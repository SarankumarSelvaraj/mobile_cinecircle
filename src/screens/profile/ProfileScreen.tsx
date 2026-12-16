/*************************************************
 * CineCircle
 * ProfileScreen.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { scale } from 'react-native-size-matters';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLOR, FONT_SIZE, FONT_WEIGHT } from '../../configs';
import { Avatar } from '../../components/common/Avatar';
import { PostCard } from '../../components/post/PostCard';
import { MovieCard } from '../../components/movie/MovieCard';
import { EmptyState } from '../../components/common/EmptyState';
import { useAppSelector, useAppDispatch, useToast } from '../../hooks';
import { clearAuth, updateUser } from '../../redux/slices/authSlice';
import { setProfile, setWatchlist, setWatchlistIds } from '../../redux/slices/appSlice';
import {
  useGetMeQuery,
  useLogoutMutation,
} from '../../redux/services/authService';
import {
  useGetFollowingFeedQuery,
  useGetUserReviewsQuery,
  useGetWatchlistQuery,
} from '../../redux/services/socialService';
import { transformApiMovie } from '../../utils/helpers';
import { IPost, IWatchlistItem } from '../../entities';
import { MainStackParamList } from '../../navigations/navigationParamsList';

type ProfileTab = 'Posts' | 'Reviews' | 'Watchlist';

export function ProfileScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const dispatch = useAppDispatch();
  const { showSuccess, showError } = useToast();

  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);
  const authUser = useAppSelector(state => state.auth.user);
  const profile = useAppSelector(state => state.app.profile);

  const [tab, setTab] = useState<ProfileTab>('Posts');
  const [refreshing, setRefreshing] = useState(false);

  // Fetch current user from backend
  const { data: meData, refetch: refetchMe } = useGetMeQuery(undefined, {
    skip: !isAuthenticated,
  });

  // Sync backend user into Redux profile
  useEffect(() => {
    if (!meData?.data) return;
    const u = meData.data;
    dispatch(updateUser(u));
    dispatch(
      setProfile({
        name: u.displayName,
        handle: u.username,
        bio: u.bio ?? '',
        avatar: u.displayName.slice(0, 2).toUpperCase(),
        favoriteGenres: [],
        languages: u.preferredLanguages ?? [],
      }),
    );
  }, [meData]);

  const username = authUser?.username ?? profile.handle;

  const {
    data: feedData,
    isLoading: feedLoading,
    refetch: refetchFeed,
  } = useGetFollowingFeedQuery({ limit: 50 }, { skip: !isAuthenticated });

  const {
    data: reviewsData,
    isLoading: reviewsLoading,
    refetch: refetchReviews,
  } = useGetUserReviewsQuery(username, { skip: !username });

  const {
    data: watchlistData,
    isLoading: watchlistLoading,
    refetch: refetchWatchlist,
  } = useGetWatchlistQuery(undefined, { skip: !isAuthenticated });

  // Sync watchlist into local Redux for MovieDetailScreen badge use
  useEffect(() => {
    if (!watchlistData?.data) return;
    const statusMap: Record<string, 'want' | 'watched'> = {};
    const idMap: Record<string, string> = {};
    watchlistData.data.forEach((item: IWatchlistItem) => {
      const movieId = String(item.providerMovieId);
      statusMap[movieId] = item.status === 'WATCHED' ? 'watched' : 'want';
      idMap[movieId] = item._id;
    });
    dispatch(setWatchlist(statusMap));
    dispatch(setWatchlistIds(idMap));
  }, [watchlistData]);

  const [logout] = useLogoutMutation();

  const myPosts: IPost[] = (feedData?.data ?? []).filter(
    p => p.authorId === username,
  );

  const myReviews = reviewsData?.data ?? [];

  const watchlistItems: IWatchlistItem[] = watchlistData?.data ?? [];
  const watchedCount = watchlistItems.filter(i => i.status === 'WATCHED').length;

  const handleSignOut = async () => {
    try {
      await logout().unwrap();
    } catch {
      // Even if the logout API fails, clear local auth
    }
    dispatch(clearAuth());
    showSuccess('Signed out');
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchMe(), refetchFeed(), refetchReviews(), refetchWatchlist()]);
    setRefreshing(false);
  };

  const render_cover = () => (
    <View style={styles.cover}>
      <View style={styles.coverOrb} />
      <Text style={styles.coverLabel}>A LIFE IN FILM</Text>
    </View>
  );

  const render_head = () => (
    <View style={styles.head}>
      <Avatar initials={profile.avatar} hue={4} size={60} />
      <View style={styles.headInfo}>
        <View style={styles.nameRow}>
          <View>
            <Text style={styles.name}>{profile.name}</Text>
            <Text style={styles.handle}>@{profile.handle}</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('EditProfile')}
            style={styles.editButton}>
            <Text style={styles.editButtonText}>Edit</Text>
          </TouchableOpacity>
        </View>
        {profile.bio ? (
          <Text style={styles.bio}>{profile.bio}</Text>
        ) : null}
        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{watchedCount}</Text>
            <Text style={styles.statLabel}>watched</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{myReviews.length}</Text>
            <Text style={styles.statLabel}>reviews</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{myPosts.length}</Text>
            <Text style={styles.statLabel}>posts</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const render_tabs = () => (
    <View style={styles.tabs}>
      {(['Posts', 'Reviews', 'Watchlist'] as ProfileTab[]).map(t => (
        <TouchableOpacity
          key={t}
          onPress={() => setTab(t)}
          style={[styles.tabButton, tab === t && styles.tabButtonActive]}>
          <Text
            style={[styles.tabText, tab === t && styles.tabTextActive]}>
            {t}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const render_posts = () => {
    if (feedLoading) return <ActivityIndicator color={COLOR.primary1} />;
    if (!myPosts.length) {
      return (
        <EmptyState
          icon="✳"
          title="Your stories start with a scene."
          text="Share what stayed with you after the credits."
        />
      );
    }
    return (
      <View style={styles.postList}>
        {myPosts.map(post => (
          <PostCard key={post._id} post={post} />
        ))}
      </View>
    );
  };

  const render_reviews = () => {
    if (reviewsLoading) return <ActivityIndicator color={COLOR.primary1} />;
    if (!myReviews.length) {
      return (
        <EmptyState
          icon="✍️"
          title="Make your first mark."
          text="Tell your circle what a film meant to you."
        />
      );
    }
    return (
      <View style={styles.reviewList}>
        {myReviews.map((review: any) => (
          <View key={String(review._id)} style={styles.reviewItem}>
            <Text style={styles.reviewTitle}>{review.title || 'Review'}</Text>
            <Text style={styles.reviewBody} numberOfLines={3}>
              {review.body}
            </Text>
            <Text style={styles.reviewMeta}>
              ★ {review.rating} · {review.createdAt}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  const render_watchlist = () => {
    if (watchlistLoading) return <ActivityIndicator color={COLOR.primary1} />;
    const movies = watchlistItems
      .filter(i => i.movie)
      .map(i => transformApiMovie(i.movie!));
    if (!movies.length) {
      return (
        <EmptyState
          icon="🔖"
          title="Your watchlist is empty"
          text="Discover and save films you want to watch."
        />
      );
    }
    return (
      <View style={styles.grid}>
        {movies.map(movie => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLOR.primary1}
            colors={[COLOR.primary1]}
          />
        }>
        {render_cover()}
        {render_head()}
        {render_tabs()}
        <View style={styles.tabContent}>
          {tab === 'Posts' && render_posts()}
          {tab === 'Reviews' && render_reviews()}
          {tab === 'Watchlist' && render_watchlist()}
        </View>
        <TouchableOpacity onPress={handleSignOut} style={styles.signOutButton}>
          <Text style={styles.signOutText}>Sign out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLOR.bg },
  scroll: { paddingBottom: scale(40) },
  cover: {
    height: scale(100),
    backgroundColor: COLOR.surface,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    padding: scale(12),
  },
  coverOrb: {
    position: 'absolute',
    width: scale(200),
    height: scale(200),
    borderRadius: scale(100),
    backgroundColor: `${COLOR.primary1}22`,
    top: -scale(80),
    right: -scale(60),
  },
  coverLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.textMuted,
    letterSpacing: 1,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  head: { padding: scale(16), gap: scale(14) },
  headInfo: { gap: scale(8) },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  name: {
    fontSize: FONT_SIZE.xl,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.extraBold,
  },
  handle: { fontSize: FONT_SIZE.sm, color: COLOR.textMuted, marginTop: scale(2) },
  editButton: {
    paddingHorizontal: scale(14),
    paddingVertical: scale(7),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: COLOR.border,
    backgroundColor: COLOR.surface,
  },
  editButtonText: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.medium,
  },
  bio: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    lineHeight: FONT_SIZE.sm * 1.5,
  },
  stats: { flexDirection: 'row', gap: scale(20), paddingTop: scale(4) },
  statItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: scale(4),
  },
  statValue: {
    fontSize: FONT_SIZE.md,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.bold,
  },
  statLabel: { fontSize: FONT_SIZE.sm, color: COLOR.textMuted },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLOR.border,
    marginHorizontal: scale(16),
  },
  tabButton: {
    flex: 1,
    paddingVertical: scale(12),
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: { borderBottomColor: COLOR.primary1 },
  tabText: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    fontWeight: FONT_WEIGHT.medium,
  },
  tabTextActive: { color: COLOR.primary1, fontWeight: FONT_WEIGHT.semiBold },
  tabContent: { paddingHorizontal: scale(16), paddingTop: scale(16) },
  postList: { gap: scale(12) },
  reviewList: { gap: scale(10) },
  reviewItem: {
    backgroundColor: COLOR.surface,
    borderRadius: scale(10),
    borderWidth: 1,
    borderColor: COLOR.border,
    padding: scale(14),
    gap: scale(4),
  },
  reviewTitle: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  reviewBody: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    lineHeight: FONT_SIZE.sm * 1.5,
  },
  reviewMeta: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.primary1,
    marginTop: scale(2),
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: scale(12) },
  signOutButton: {
    marginHorizontal: scale(16),
    marginTop: scale(32),
    padding: scale(14),
    backgroundColor: COLOR.surface,
    borderRadius: scale(10),
    borderWidth: 1,
    borderColor: COLOR.border,
    alignItems: 'center',
  },
  signOutText: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.error100,
    fontWeight: FONT_WEIGHT.medium,
  },
});
