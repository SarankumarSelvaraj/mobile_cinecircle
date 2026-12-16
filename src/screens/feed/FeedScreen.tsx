/*************************************************
 * CineCircle
 * FeedScreen.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  KeyboardAvoidingView,
  Platform,
  ListRenderItem,
  ActivityIndicator,
} from 'react-native';
import { scale, moderateScale } from 'react-native-size-matters';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLOR, FONT_SIZE, FONT_WEIGHT } from '../../configs';
import { IPost } from '../../entities';
import { PostCard } from '../../components/post/PostCard';
import { Avatar } from '../../components/common/Avatar';
import { EmptyState } from '../../components/common/EmptyState';
import { PostCardSkeleton } from '../../components/common/SkeletonCard';
import { useAppSelector, useAppDispatch, useToast } from '../../hooks';
import { updatePost } from '../../redux/slices/appSlice';
import {
  useGetFollowingFeedQuery,
  useCreatePostMutation,
  useLikePostMutation,
} from '../../redux/services/socialService';
import { MainStackParamList } from '../../navigations/navigationParamsList';

export function FeedScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const dispatch = useAppDispatch();
  const { showSuccess, showError } = useToast();

  const profile = useAppSelector(state => state.app.profile);
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);

  const [tab, setTab] = useState<'following' | 'foryou'>('following');
  const [draft, setDraft] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const {
    data: feedData,
    isLoading,
    isFetching,
    refetch,
  } = useGetFollowingFeedQuery(
    { limit: 30 },
    { skip: !isAuthenticated },
  );

  const [createPost, { isLoading: posting }] = useCreatePostMutation();
  const [likePost] = useLikePostMutation();

  const posts: IPost[] = feedData?.data ?? [];
  const displayPosts =
    tab === 'foryou'
      ? [...posts].sort((a, b) => b.likes - a.likes)
      : posts;

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handlePost = async () => {
    if (!draft.trim()) return;
    try {
      await createPost({ text: draft.trim(), visibility: 'PUBLIC' }).unwrap();
      setDraft('');
      showSuccess('Post shared');
      refetch();
    } catch (err: any) {
      showError(err?.data?.error?.message ?? 'Failed to post. Try again.');
    }
  };

  const handleLike = async (post: IPost) => {
    // Optimistic UI update
    dispatch(
      updatePost({
        id: post.id,
        changes: {
          liked: !post.liked,
          likes: post.liked ? post.likes - 1 : post.likes + 1,
        },
      }),
    );
    try {
      await likePost({ postId: post._id, liked: post.liked }).unwrap();
    } catch {
      // Revert on failure
      dispatch(
        updatePost({
          id: post.id,
          changes: { liked: post.liked, likes: post.likes },
        }),
      );
    }
  };

  const render_header = () => (
    <View style={styles.pageHeader}>
      <View>
        <Text style={styles.eyebrow}>CINECIRCLE</Text>
        <Text style={styles.pageTitle}>Your circle</Text>
      </View>
      <TouchableOpacity
        onPress={() => navigation.navigate('Trending')}
        style={styles.headerAction}>
        <Text style={styles.headerActionIcon}>🔥</Text>
      </TouchableOpacity>
    </View>
  );

  const render_composer = () => (
    <View style={styles.composer}>
      <Avatar initials={profile.avatar} hue={4} size={32} />
      <View style={styles.composerInput}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Share a thought, a scene, a feeling..."
          placeholderTextColor={COLOR.textMuted}
          style={styles.composerTextInput}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          onPress={handlePost}
          disabled={!draft.trim() || posting}
          style={[
            styles.postButton,
            (!draft.trim() || posting) && styles.postButtonDisabled,
          ]}
          accessibilityLabel="Post">
          {posting ? (
            <ActivityIndicator size="small" color={COLOR.bg} />
          ) : (
            <Text style={styles.postButtonText}>↑</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  const render_tabs = () => (
    <View style={styles.tabs}>
      <TouchableOpacity
        onPress={() => setTab('following')}
        style={[styles.tab, tab === 'following' && styles.tabActive]}>
        <Text
          style={[
            styles.tabText,
            tab === 'following' && styles.tabTextActive,
          ]}>
          Following
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => setTab('foryou')}
        style={[styles.tab, tab === 'foryou' && styles.tabActive]}>
        <Text
          style={[styles.tabText, tab === 'foryou' && styles.tabTextActive]}>
          For you ✨
        </Text>
      </TouchableOpacity>
    </View>
  );

  const render_item: ListRenderItem<IPost> = ({ item }) => (
    <PostCard
      post={item}
      onLike={() => handleLike(item)}
      onComment={() => navigation.navigate('PostDetail', { postId: item._id })}
    />
  );

  const render_empty = () => {
    if (isLoading) {
      return (
        <View style={styles.skeletonList}>
          {[1, 2, 3].map(k => (
            <PostCardSkeleton key={k} />
          ))}
        </View>
      );
    }
    return (
      <EmptyState
        icon="💬"
        title="Your circle is quiet"
        text="Follow a few film lovers and their stories will show up here."
      />
    );
  };

  const render_separator = () => <View style={styles.separator} />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          data={displayPosts}
          keyExtractor={item => item._id}
          renderItem={render_item}
          ListHeaderComponent={
            <View>
              {render_header()}
              {render_composer()}
              {render_tabs()}
            </View>
          }
          ListEmptyComponent={render_empty}
          ItemSeparatorComponent={render_separator}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing || isFetching}
              onRefresh={handleRefresh}
              tintColor={COLOR.primary1}
              colors={[COLOR.primary1]}
            />
          }
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLOR.bg,
  },
  container: {
    flex: 1,
  },
  list: {
    paddingHorizontal: scale(16),
    paddingBottom: scale(32),
    gap: scale(12),
  },
  pageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: scale(16),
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
  },
  headerAction: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: COLOR.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLOR.border,
  },
  headerActionIcon: {
    fontSize: moderateScale(16),
  },
  composer: {
    flexDirection: 'row',
    gap: scale(10),
    backgroundColor: COLOR.surface,
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: COLOR.border,
    padding: scale(12),
    marginBottom: scale(4),
  },
  composerInput: {
    flex: 1,
    flexDirection: 'row',
    gap: scale(8),
    alignItems: 'flex-end',
  },
  composerTextInput: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    color: COLOR.text,
    maxHeight: scale(100),
    paddingTop: 0,
    paddingBottom: 0,
  },
  postButton: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    backgroundColor: COLOR.primary1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postButtonDisabled: {
    opacity: 0.4,
  },
  postButtonText: {
    fontSize: moderateScale(16),
    color: COLOR.bg,
    fontWeight: FONT_WEIGHT.bold,
  },
  tabs: {
    flexDirection: 'row',
    gap: scale(4),
    marginBottom: scale(8),
    borderBottomWidth: 1,
    borderBottomColor: COLOR.border,
  },
  tab: {
    paddingHorizontal: scale(4),
    paddingVertical: scale(10),
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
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
  separator: {
    height: scale(10),
  },
  skeletonList: {
    gap: scale(12),
  },
});
