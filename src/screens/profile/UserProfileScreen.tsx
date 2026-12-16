/*************************************************
 * CineCircle
 * UserProfileScreen.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { scale } from 'react-native-size-matters';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MainStackParamList } from '../../navigations/navigationParamsList';
import { COLOR, FONT_SIZE, FONT_WEIGHT } from '../../configs';
import { Avatar } from '../../components/common/Avatar';
import { EmptyState } from '../../components/common/EmptyState';
import { PostCard } from '../../components/post/PostCard';
import { useAppSelector, useToast } from '../../hooks';
import {
  useGetUserProfileQuery,
  useGetUserReviewsQuery,
  useFollowUserMutation,
} from '../../redux/services/socialService';

type Props = NativeStackScreenProps<MainStackParamList, 'UserProfile'>;

export function UserProfileScreen({ route }: Props) {
  const { username } = route.params;
  const { showSuccess, showError } = useToast();

  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);
  const authUser = useAppSelector(state => state.auth.user);

  const [tab, setTab] = useState<'Posts' | 'Reviews'>('Posts');
  const [refreshing, setRefreshing] = useState(false);

  const {
    data: profileData,
    isLoading: profileLoading,
    refetch: refetchProfile,
  } = useGetUserProfileQuery(username);

  const {
    data: reviewsData,
    isLoading: reviewsLoading,
    refetch: refetchReviews,
  } = useGetUserReviewsQuery(username);

  const [followUser, { isLoading: followLoading }] = useFollowUserMutation();

  const person = profileData?.data ?? null;
  const reviews = reviewsData?.data ?? [];
  const isFollowing = person?.isFollowing ?? false;

  const handleFollow = async () => {
    if (!person) return;
    try {
      await followUser({ userId: person._id ?? person.id, following: isFollowing }).unwrap();
      showSuccess(isFollowing ? 'Unfollowed' : `Following @${username}`);
      refetchProfile();
    } catch (err: any) {
      showError(err?.data?.error?.message ?? 'Failed to update follow.');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchProfile(), refetchReviews()]);
    setRefreshing(false);
  };

  if (profileLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <ActivityIndicator
          color={COLOR.primary1}
          size="large"
          style={styles.loader}
        />
      </SafeAreaView>
    );
  }

  if (!person) {
    return (
      <SafeAreaView style={styles.safe}>
        <EmptyState
          icon="🔍"
          title="Profile not found"
          text="This user may not exist."
        />
      </SafeAreaView>
    );
  }

  const avatarInitials = person.displayName?.slice(0, 2).toUpperCase() ?? '??';
  const isSelf = authUser?.username === username;

  const render_head = () => (
    <View style={styles.head}>
      <Avatar
        initials={avatarInitials}
        hue={username.length % 6}
        size={56}
      />
      <View style={styles.headInfo}>
        <Text style={styles.name}>{person.displayName}</Text>
        <Text style={styles.handle}>@{person.username}</Text>
        {person.bio ? <Text style={styles.bio}>{person.bio}</Text> : null}
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {(person.followerCount ?? 0).toLocaleString()}
            </Text>
            <Text style={styles.statLabel}>followers</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {person.followingCount ?? 0}
            </Text>
            <Text style={styles.statLabel}>following</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{person.reviewCount ?? 0}</Text>
            <Text style={styles.statLabel}>reviews</Text>
          </View>
        </View>
        {!isSelf && isAuthenticated && (
          <TouchableOpacity
            onPress={handleFollow}
            disabled={followLoading}
            style={[styles.followButton, isFollowing && styles.followingButton]}>
            <Text
              style={[
                styles.followButtonText,
                isFollowing && styles.followingButtonText,
              ]}>
              {followLoading
                ? '...'
                : isFollowing
                  ? '✓ Following'
                  : '+ Follow'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const render_tabs = () => (
    <View style={styles.tabs}>
      {(['Posts', 'Reviews'] as const).map(t => (
        <TouchableOpacity
          key={t}
          onPress={() => setTab(t)}
          style={[styles.tabButton, tab === t && styles.tabButtonActive]}>
          <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
            {t}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const render_reviews = () => {
    if (reviewsLoading) return <ActivityIndicator color={COLOR.primary1} />;
    if (!reviews.length) {
      return (
        <EmptyState
          icon="✍️"
          title="No reviews yet"
          text="They haven't reviewed anything yet."
        />
      );
    }
    return (
      <View style={styles.reviewList}>
        {reviews.map((review: any) => (
          <View key={String(review._id)} style={styles.reviewItem}>
            <Text style={styles.reviewTitle}>{review.title || 'Review'}</Text>
            <Text style={styles.reviewBody} numberOfLines={3}>
              {review.body}
            </Text>
            <Text style={styles.reviewMeta}>★ {review.rating}</Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLOR.primary1}
            colors={[COLOR.primary1]}
          />
        }>
        {render_head()}
        {render_tabs()}
        <View style={styles.content}>
          {tab === 'Posts' && (
            <EmptyState
              icon="✳"
              title="No posts yet"
              text="Check back for their latest thoughts."
            />
          )}
          {tab === 'Reviews' && render_reviews()}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLOR.bg },
  loader: { flex: 1 },
  scroll: { paddingBottom: scale(32) },
  head: { padding: scale(16), gap: scale(14) },
  headInfo: { gap: scale(8) },
  name: {
    fontSize: FONT_SIZE.xl,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.extraBold,
  },
  handle: { fontSize: FONT_SIZE.sm, color: COLOR.textMuted },
  bio: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    lineHeight: FONT_SIZE.sm * 1.5,
  },
  stats: { flexDirection: 'row', gap: scale(20) },
  stat: { flexDirection: 'row', gap: scale(4), alignItems: 'center' },
  statValue: {
    fontSize: FONT_SIZE.md,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.bold,
  },
  statLabel: { fontSize: FONT_SIZE.sm, color: COLOR.textMuted },
  followButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: scale(20),
    paddingVertical: scale(9),
    backgroundColor: COLOR.primary1,
    borderRadius: scale(20),
  },
  followingButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLOR.border,
  },
  followButtonText: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.bg,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  followingButtonText: { color: COLOR.textMuted },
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
  content: { paddingHorizontal: scale(16), paddingTop: scale(16) },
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
  reviewMeta: { fontSize: FONT_SIZE.xs, color: COLOR.primary1 },
});
