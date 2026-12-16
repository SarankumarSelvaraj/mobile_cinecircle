/*************************************************
 * CineCircle
 * ProfileScreen.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  RefreshControl,
} from 'react-native';
import {scale, moderateScale} from 'react-native-size-matters';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {SafeAreaView} from 'react-native-safe-area-context';
import {COLOR, FONT_SIZE, FONT_WEIGHT} from '../../configs';
import {Avatar} from '../../components/common/Avatar';
import {PostCard} from '../../components/post/PostCard';
import {MovieCard} from '../../components/movie/MovieCard';
import {EmptyState} from '../../components/common/EmptyState';
import {useAppSelector, useAppDispatch, useToast} from '../../hooks';
import {removeWatchlistItem, updatePost} from '../../redux/slices/appSlice';
import {clearAuth} from '../../redux/slices/authSlice';
import {movies as seedMovies} from '../../utils/storeData';
import {MainStackParamList} from '../../navigations/navigationParamsList';
import {IPost} from '../../entities';

type ProfileTab = 'Posts' | 'Reviews' | 'Watchlist';

export function ProfileScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const dispatch = useAppDispatch();
  const {showSuccess} = useToast();

  const profile = useAppSelector(state => state.app.profile);
  const authUser = useAppSelector(state => state.auth.user);
  const posts = useAppSelector(state => state.app.posts);
  const reviews = useAppSelector(state => state.app.reviews);
  const watchlist = useAppSelector(state => state.app.watchlist);
  const catalogMovies = useAppSelector(state => state.app.catalogMovies);

  const [tab, setTab] = useState<ProfileTab>('Posts');
  const [refreshing, setRefreshing] = useState(false);

  const allMovies = [
    ...seedMovies,
    ...catalogMovies.filter(cm => !seedMovies.some(sm => sm.id === cm.id)),
  ];

  const userPosts = posts.filter(p => p.handle === profile.handle);
  const userReviews = reviews.filter(r => r.handle === profile.handle);
  const watchedCount = Object.values(watchlist).filter(s => s === 'watched').length;
  const watchlistMovies = allMovies.filter(m => watchlist[m.id]);

  const handleSignOut = () => {
    dispatch(clearAuth());
    showSuccess('Signed out');
  };

  const handleLike = (post: IPost) => {
    dispatch(
      updatePost({
        id: post.id,
        changes: {
          liked: !post.liked,
          likes: post.liked ? post.likes - 1 : post.likes + 1,
        },
      }),
    );
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 600));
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
        {profile.favoriteGenres.length > 0 && (
          <View style={styles.tags}>
            {profile.favoriteGenres.map(g => (
              <View key={g} style={styles.tag}>
                <Text style={styles.tagText}>{g}</Text>
              </View>
            ))}
            {profile.languages.slice(0, 2).map(l => (
              <View key={l} style={[styles.tag, styles.tagLanguage]}>
                <Text style={styles.tagText}>{l}</Text>
              </View>
            ))}
          </View>
        )}
        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{watchedCount}</Text>
            <Text style={styles.statLabel}>watched</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{userReviews.length}</Text>
            <Text style={styles.statLabel}>reviews</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{userPosts.length}</Text>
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
    if (!userPosts.length) {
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
        {userPosts.map(post => (
          <PostCard
            key={post.id}
            post={post}
            onLike={() => handleLike(post)}
          />
        ))}
      </View>
    );
  };

  const render_reviews = () => {
    if (!userReviews.length) {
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
        {userReviews.map(review => (
          <View key={review.id} style={styles.reviewItem}>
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
    if (!watchlistMovies.length) {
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
        {watchlistMovies.map(movie => (
          <MovieCard
            key={movie.id}
            movie={movie}
            watchlistStatus={watchlist[movie.id] as 'want' | 'watched'}
          />
        ))}
      </View>
    );
  };

  const render_signout = () => (
    <TouchableOpacity onPress={handleSignOut} style={styles.signOutButton}>
      <Text style={styles.signOutText}>Sign out</Text>
    </TouchableOpacity>
  );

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
        {render_signout()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLOR.bg,
  },
  scroll: {
    paddingBottom: scale(40),
  },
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
  head: {
    padding: scale(16),
    gap: scale(14),
  },
  headInfo: {
    gap: scale(8),
  },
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
  handle: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    marginTop: scale(2),
  },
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
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(6),
  },
  tag: {
    backgroundColor: COLOR.surface,
    borderWidth: 1,
    borderColor: COLOR.border,
    borderRadius: scale(10),
    paddingHorizontal: scale(10),
    paddingVertical: scale(3),
  },
  tagLanguage: {
    borderColor: `${COLOR.primary1}44`,
    backgroundColor: `${COLOR.primary1}11`,
  },
  tagText: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.textMuted,
  },
  stats: {
    flexDirection: 'row',
    gap: scale(20),
    paddingTop: scale(4),
  },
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
  statLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
  },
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
  tabButtonActive: {
    borderBottomColor: COLOR.primary1,
  },
  tabText: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    fontWeight: FONT_WEIGHT.medium,
  },
  tabTextActive: {
    color: COLOR.primary1,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  tabContent: {
    paddingHorizontal: scale(16),
    paddingTop: scale(16),
  },
  postList: {
    gap: scale(12),
  },
  reviewList: {
    gap: scale(10),
  },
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(12),
  },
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
