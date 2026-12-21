/*************************************************
 * CineCircle
 * CommunityScreen.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ListRenderItem,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { scale, moderateScale } from 'react-native-size-matters';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLOR, FONT_SIZE, FONT_WEIGHT } from '../../configs';
import { IUser } from '../../entities';
import { Avatar } from '../../components/common/Avatar';
import { EmptyState } from '../../components/common/EmptyState';
import { useAppSelector, useToast } from '../../hooks';
import {
  useGetSuggestedUsersQuery,
  useFollowUserMutation,
} from '../../redux/services/socialService';
import { MainStackParamList } from '../../navigations/navigationParamsList';

export function CommunityScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { showSuccess, showError } = useToast();

  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);
  const authUser = useAppSelector(state => state.auth.user);

  const [refreshing, setRefreshing] = useState(false);

  // Fetch suggested users from backend
  const {
    data: usersData,
    isLoading,
    refetch,
  } = useGetSuggestedUsersQuery();

  const [followUser] = useFollowUserMutation();

  const users: IUser[] = usersData?.data ?? [];

  const handleFollow = async (user: IUser) => {
    try {
      await followUser({
        userId: user._id ?? user.id,
        following: (user as any).isFollowing ?? false,
      }).unwrap();
      const isNowFollowing = !((user as any).isFollowing ?? false);
      showSuccess(
        isNowFollowing ? `Following @${user.username}` : 'Unfollowed',
      );
      refetch();
    } catch (err: any) {
      showError(err?.data?.error?.message ?? 'Failed to update follow.');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const render_heading = () => (
    <View style={styles.pageHeader}>
      <View>
        <Text style={styles.eyebrow}>PEOPLE WHO GET IT</Text>
        <Text style={styles.pageTitle}>Find your film people.</Text>
        <Text style={styles.pageSubtitle}>
          Follow curious viewers, thoughtful reviewers, and regional-cinema fans.
        </Text>
      </View>
      {users.length > 0 && (
        <View style={styles.memberCount}>
          <Feather name="users" size={moderateScale(12)} color={COLOR.textMuted} />
          <Text style={styles.memberCountText}>
            {users.length} film lovers
          </Text>
        </View>
      )}
    </View>
  );

  const render_person: ListRenderItem<IUser> = ({ item, index }) => {
    const isFollowing = (item as any).isFollowing ?? false;
    const isSelf = authUser?.username === item.username;
    const avatarInitials = item.displayName?.slice(0, 2).toUpperCase() ?? '??';

    return (
      <View style={styles.personCard}>
        <View style={styles.personCardAccent}>
          <Text style={styles.personCardNumber}>
            #{String(index + 1).padStart(2, '0')}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('UserProfile', { username: item.username })
          }
          style={styles.personMain}>
          <Avatar initials={avatarInitials} hue={index + 1} size={48} />
          <View style={styles.personInfo}>
            <Text style={styles.personName}>{item.displayName}</Text>
            <Text style={styles.personHandle}>@{item.username}</Text>
            {item.bio ? (
              <Text style={styles.personBio} numberOfLines={2}>
                {item.bio}
              </Text>
            ) : null}
          </View>
        </TouchableOpacity>
        {!isSelf && isAuthenticated && (
          <View style={styles.personFooter}>
            <Text style={styles.personStats} />
            <TouchableOpacity
              onPress={() => handleFollow(item)}
              style={[
                styles.followButton,
                isFollowing && styles.followingButton,
              ]}>
              <Feather
                name={isFollowing ? 'user-check' : 'user-plus'}
                size={moderateScale(13)}
                color={isFollowing ? COLOR.textMuted : COLOR.bg}
              />
              <Text
                style={[
                  styles.followButtonText,
                  isFollowing && styles.followingButtonText,
                ]}>
                {isFollowing ? 'Following' : 'Follow'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ActivityIndicator
          color={COLOR.primary1}
          size="large"
          style={styles.loader}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={users}
        keyExtractor={item => item._id ?? item.id}
        renderItem={render_person}
        ListHeaderComponent={
          <View>
            {render_heading()}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>People to know</Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="👥"
            title="Your community is just getting started"
            text="Invite a few film lovers to join CineCircle."
          />
        }
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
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
  safe: { flex: 1, backgroundColor: COLOR.bg },
  loader: { flex: 1 },
  list: {
    paddingHorizontal: scale(16),
    paddingBottom: scale(32),
    gap: scale(12),
  },
  pageHeader: {
    paddingTop: scale(16),
    paddingBottom: scale(8),
    gap: scale(12),
  },
  eyebrow: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.textMuted,
    letterSpacing: 1,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  pageTitle: {
    fontSize: FONT_SIZE.xxl,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.extraBold,
    letterSpacing: -0.3,
    marginTop: scale(2),
  },
  pageSubtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    lineHeight: FONT_SIZE.sm * 1.5,
  },
  memberCount: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: scale(4) },
  memberCountText: { fontSize: FONT_SIZE.sm, color: COLOR.textMuted },
  sectionHeader: { marginBottom: scale(4) },
  sectionTitle: {
    fontSize: FONT_SIZE.xl,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.bold,
  },
  personCard: {
    backgroundColor: COLOR.surface,
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: COLOR.border,
    overflow: 'hidden',
  },
  personCardAccent: {
    backgroundColor: COLOR.surfaceRaised,
    paddingHorizontal: scale(14),
    paddingVertical: scale(8),
    borderBottomWidth: 1,
    borderBottomColor: COLOR.border,
  },
  personCardNumber: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.textMuted,
    fontWeight: FONT_WEIGHT.semiBold,
    letterSpacing: 0.5,
  },
  personMain: {
    flexDirection: 'row',
    padding: scale(14),
    gap: scale(12),
    alignItems: 'flex-start',
  },
  personInfo: { flex: 1, gap: scale(2) },
  personName: {
    fontSize: FONT_SIZE.md,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  personHandle: { fontSize: FONT_SIZE.sm, color: COLOR.textMuted },
  personBio: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    lineHeight: FONT_SIZE.sm * 1.5,
    marginTop: scale(2),
  },
  personFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: scale(14),
    paddingVertical: scale(10),
    borderTopWidth: 1,
    borderTopColor: COLOR.border,
  },
  personStats: { flex: 1 },
  followButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
    paddingHorizontal: scale(14),
    paddingVertical: scale(7),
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
});
