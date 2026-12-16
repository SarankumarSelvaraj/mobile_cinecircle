/*************************************************
 * CineCircle
 * PostDetailScreen.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ListRenderItem,
  ActivityIndicator,
} from 'react-native';
import { scale, moderateScale } from 'react-native-size-matters';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MainStackParamList } from '../../navigations/navigationParamsList';
import { COLOR, FONT_SIZE, FONT_WEIGHT } from '../../configs';
import { IComment, IPost } from '../../entities';
import { Avatar } from '../../components/common/Avatar';
import { PostCard } from '../../components/post/PostCard';
import { EmptyState } from '../../components/common/EmptyState';
import { useAppSelector, useAppDispatch, useToast } from '../../hooks';
import {
  useGetPostQuery,
  useGetCommentsQuery,
  useCreateCommentMutation,
  useLikePostMutation,
} from '../../redux/services/socialService';

type Props = NativeStackScreenProps<MainStackParamList, 'PostDetail'>;

export function PostDetailScreen({ route }: Props) {
  const { postId } = route.params;
  const { showSuccess, showError } = useToast();

  const profile = useAppSelector(state => state.app.profile);

  const { data: postData, isLoading: postLoading } = useGetPostQuery(postId);
  const {
    data: commentsData,
    isLoading: commentsLoading,
    refetch: refetchComments,
  } = useGetCommentsQuery(postId);

  const [createComment, { isLoading: submitting }] = useCreateCommentMutation();
  const [likePost] = useLikePostMutation();

  const post: IPost | null = postData?.data ?? null;
  const comments: IComment[] = (commentsData?.data ?? []).map((c: any) => ({
    _id: String(c._id),
    id: String(c._id),
    postId,
    authorId: c.authorId?.username ?? '',
    body: c.body,
    text: c.body,
    createdAt: c.createdAt ?? '',
    updatedAt: c.updatedAt ?? '',
    user: c.authorId?.displayName ?? '',
    handle: c.authorId?.username ?? '',
    avatar: (c.authorId?.displayName ?? '??').slice(0, 2).toUpperCase(),
  }));

  const [commentText, setCommentText] = useState('');

  const handleLike = async (p: IPost) => {
    try {
      await likePost({ postId: p._id, liked: p.liked }).unwrap();
    } catch {
      showError('Failed to update like.');
    }
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    try {
      await createComment({ postId, body: commentText.trim() }).unwrap();
      setCommentText('');
      showSuccess('Comment added');
      refetchComments();
    } catch (err: any) {
      showError(err?.data?.error?.message ?? 'Failed to add comment.');
    }
  };

  const render_comment: ListRenderItem<IComment> = ({ item }) => (
    <View style={styles.commentItem}>
      <Avatar
        initials={item.avatar}
        hue={item.handle.length % 6}
        size={28}
      />
      <View style={styles.commentBody}>
        <View style={styles.commentHeader}>
          <Text style={styles.commentUser}>{item.user}</Text>
          <Text style={styles.commentHandle}>@{item.handle}</Text>
        </View>
        <Text style={styles.commentText}>{item.text}</Text>
      </View>
    </View>
  );

  const render_composer = () => (
    <View style={styles.composer}>
      <Avatar initials={profile.avatar} hue={4} size={28} />
      <TextInput
        value={commentText}
        onChangeText={setCommentText}
        placeholder="Add a comment…"
        placeholderTextColor={COLOR.textMuted}
        style={styles.composerInput}
        returnKeyType="send"
        onSubmitEditing={handleAddComment}
      />
      <TouchableOpacity
        onPress={handleAddComment}
        disabled={!commentText.trim() || submitting}
        style={[
          styles.sendButton,
          (!commentText.trim() || submitting) && styles.sendButtonDisabled,
        ]}>
        {submitting ? (
          <ActivityIndicator size="small" color={COLOR.bg} />
        ) : (
          <Text style={styles.sendButtonText}>↑</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  if (postLoading) {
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

  if (!post) {
    return (
      <SafeAreaView style={styles.safe}>
        <EmptyState
          icon="🔍"
          title="Post not found"
          text="This post may have been removed."
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={80}>
        <FlatList
          data={comments}
          keyExtractor={item => item._id}
          renderItem={render_comment}
          ListHeaderComponent={
            <View style={styles.postWrapper}>
              <PostCard post={post} onLike={() => handleLike(post)} />
              {commentsLoading ? (
                <ActivityIndicator color={COLOR.primary1} />
              ) : (
                <Text style={styles.commentsHeading}>
                  {comments.length} comment{comments.length !== 1 ? 's' : ''}
                </Text>
              )}
            </View>
          }
          ListEmptyComponent={
            commentsLoading ? null : (
              <EmptyState
                icon="💬"
                title="No comments yet"
                text="Be the first to leave a thought."
              />
            )
          }
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
        {render_composer()}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLOR.bg,
  },
  loader: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  list: {
    paddingHorizontal: scale(16),
    paddingBottom: scale(16),
    gap: scale(12),
  },
  postWrapper: {
    gap: scale(16),
    paddingTop: scale(16),
    paddingBottom: scale(8),
  },
  commentsHeading: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    fontWeight: FONT_WEIGHT.semiBold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  commentItem: {
    flexDirection: 'row',
    gap: scale(10),
    paddingVertical: scale(8),
  },
  commentBody: {
    flex: 1,
    gap: scale(2),
  },
  commentHeader: {
    flexDirection: 'row',
    gap: scale(6),
    alignItems: 'center',
  },
  commentUser: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  commentHandle: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.textMuted,
  },
  commentText: {
    fontSize: FONT_SIZE.md,
    color: COLOR.text,
    lineHeight: FONT_SIZE.md * 1.5,
  },
  composer: {
    flexDirection: 'row',
    gap: scale(10),
    padding: scale(12),
    backgroundColor: COLOR.surface,
    borderTopWidth: 1,
    borderTopColor: COLOR.border,
    alignItems: 'center',
  },
  composerInput: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    color: COLOR.text,
    paddingVertical: scale(8),
  },
  sendButton: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    backgroundColor: COLOR.primary1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.4,
  },
  sendButtonText: {
    fontSize: moderateScale(16),
    color: COLOR.bg,
    fontWeight: FONT_WEIGHT.bold,
  },
});
