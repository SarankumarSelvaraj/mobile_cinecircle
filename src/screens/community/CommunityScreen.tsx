/*************************************************
 * CineCircle
 * CommunityScreen.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ListRenderItem,
  RefreshControl,
} from 'react-native';
import {scale, moderateScale} from 'react-native-size-matters';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {SafeAreaView} from 'react-native-safe-area-context';
import {COLOR, FONT_SIZE, FONT_WEIGHT} from '../../configs';
import {IPerson} from '../../entities';
import {Avatar} from '../../components/common/Avatar';
import {EmptyState} from '../../components/common/EmptyState';
import {useAppSelector, useAppDispatch, useToast} from '../../hooks';
import {addFollowing, removeFollowing} from '../../redux/slices/appSlice';
import {people} from '../../utils/storeData';
import {MainStackParamList} from '../../navigations/navigationParamsList';

export function CommunityScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const dispatch = useAppDispatch();
  const {showSuccess} = useToast();

  const following = useAppSelector(state => state.app.following);
  const authUser = useAppSelector(state => state.auth.user);

  const [refreshing, setRefreshing] = useState(false);

  const handleFollow = (handle: string) => {
    const isFollowing = following.includes(handle);
    if (isFollowing) {
      dispatch(removeFollowing(handle));
      showSuccess('Unfollowed');
    } else {
      dispatch(addFollowing(handle));
      showSuccess(`Following @${handle}`);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 600));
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
      <View style={styles.memberCount}>
        <Text style={styles.memberCountText}>👥 2,408 film lovers</Text>
      </View>
    </View>
  );

  const render_banner = () => (
    <View style={styles.banner}>
      <View style={styles.bannerAvatars}>
        {['RN', 'KI', 'DS', 'AR'].map((initials, i) => (
          <View key={i} style={[styles.bannerAvatarWrapper, {marginLeft: i > 0 ? scale(-10) : 0}]}>
            <Avatar initials={initials} hue={i + 1} size={28} />
          </View>
        ))}
      </View>
      <View style={styles.bannerContent}>
        <Text style={styles.bannerTitle}>
          Your circle is where the good conversations happen.
        </Text>
        <Text style={styles.bannerSubtitle}>
          Follow people whose taste makes you curious.
        </Text>
      </View>
    </View>
  );

  const render_person: ListRenderItem<IPerson> = ({item, index}) => {
    const isFollowing = following.includes(item.handle);
    return (
      <View style={[styles.personCard, {borderTopColor: `${['#5986a6', '#729576', '#d4a25b', '#a78bfa', '#bd8f7a', '#ce994e'][index % 6]}44`}]}>
        <View style={styles.personCardAccent}>
          <Text style={styles.personCardNumber}>#{String(index + 1).padStart(2, '0')}</Text>
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('UserProfile', {username: item.handle})}
          style={styles.personMain}>
          <Avatar initials={item.avatar} hue={index + 1} size={48} />
          <View style={styles.personInfo}>
            <Text style={styles.personName}>{item.name}</Text>
            <Text style={styles.personHandle}>@{item.handle}</Text>
            <Text style={styles.personBio} numberOfLines={2}>{item.bio}</Text>
          </View>
        </TouchableOpacity>
        <View style={styles.personFooter}>
          <Text style={styles.personStats}>
            <Text style={styles.personStatValue}>{item.followers.toLocaleString()}</Text>
            <Text style={styles.personStatLabel}> followers</Text>
          </Text>
          <TouchableOpacity
            onPress={() => handleFollow(item.handle)}
            style={[
              styles.followButton,
              isFollowing && styles.followingButton,
            ]}>
            <Text
              style={[
                styles.followButtonText,
                isFollowing && styles.followingButtonText,
              ]}>
              {isFollowing ? '✓ Following' : '+ Follow'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={people}
        keyExtractor={item => item.id}
        renderItem={render_person}
        ListHeaderComponent={
          <View>
            {render_heading()}
            {render_banner()}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>People to know</Text>
              <Text style={styles.sectionSub}>Based on films you enjoy</Text>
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
  safe: {
    flex: 1,
    backgroundColor: COLOR.bg,
  },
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
  memberCount: {
    alignSelf: 'flex-start',
  },
  memberCountText: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
  },
  banner: {
    flexDirection: 'row',
    backgroundColor: COLOR.surface,
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: COLOR.border,
    padding: scale(14),
    gap: scale(12),
    alignItems: 'center',
    marginBottom: scale(8),
  },
  bannerAvatars: {
    flexDirection: 'row',
  },
  bannerAvatarWrapper: {
    borderWidth: 2,
    borderColor: COLOR.bg,
    borderRadius: scale(16),
  },
  bannerContent: {
    flex: 1,
    gap: scale(2),
  },
  bannerTitle: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.semiBold,
    lineHeight: FONT_SIZE.sm * 1.4,
  },
  bannerSubtitle: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.textMuted,
  },
  sectionHeader: {
    marginBottom: scale(4),
  },
  sectionTitle: {
    fontSize: FONT_SIZE.xl,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.bold,
  },
  sectionSub: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    marginTop: scale(2),
  },
  personCard: {
    backgroundColor: COLOR.surface,
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: COLOR.border,
    overflow: 'hidden',
    gap: scale(0),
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
  personInfo: {
    flex: 1,
    gap: scale(2),
  },
  personName: {
    fontSize: FONT_SIZE.md,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  personHandle: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
  },
  personBio: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    lineHeight: FONT_SIZE.sm * 1.5,
    marginTop: scale(2),
  },
  personFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(14),
    paddingVertical: scale(10),
    borderTopWidth: 1,
    borderTopColor: COLOR.border,
  },
  personStats: {
    fontSize: FONT_SIZE.sm,
  },
  personStatValue: {
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  personStatLabel: {
    color: COLOR.textMuted,
  },
  followButton: {
    paddingHorizontal: scale(16),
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
  followingButtonText: {
    color: COLOR.textMuted,
  },
});
