/*************************************************
 * CineCircle
 * PostDetailScreen.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React, {useState} from 'react';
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
} from 'react-native';
import {scale, moderateScale} from 'react-native-size-matters';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {SafeAreaView} from 'react-native-safe-area-context';
import {MainStackParamList} from '../../navigations/navigationParamsList';
import {COLOR, FONT_SIZE, FONT_WEIGHT} from '../../configs';
import {IComment, IPost} from '../../entities';
import {Avatar} from '../../components/common/Avatar';
import {PostCard} from '../../components/post/PostCard';
import {EmptyState} from '../../components/common/EmptyState';
import {useAppSelector, useAppDispatch, useToast} from '../../hooks';
import {
  addComment,
  updatePost,
  setPostComments,
  updateComment,
  removeComment,
} from '../../redux/slices/appSlice';
import {generateId} from '../../utils/helpers';

type Props = NativeStackScreenProps<MainStackParamList, 'PostDetail'>;

export function PostDetailScreen({route}: Props) {
  const {postId} = route.params;
  const dispatch = useAppDispatch();
  const {showSuccess} = useToast();

  const profile = useAppSelector(state => state.app.profile);
  const posts = useAppSelector(state => state.app.posts);
  const postComments = useAppSelector(state => state.app.postComments);

  const post = posts.find(p => p.id === postId);
  const comments = postComments[postId] ?? [];

  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLike = (p: IPost) => {
    dispatch(
      updatePost({
        id: p.id,
        changes: {
          liked: !p.liked,
          likes: p.liked ? p.likes - 1 : p.likes + 1,
        },
      }),
    );
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    setSubmitting(true);
    const comment: IComment = {
      _id: generateId(),
      id: generateId(),
      postId,
      authorId: profile.handle,
      body: commentText.trim(),
      text: commentText.trim(),
      createdAt: 'Just now',
      updatedAt: 'Just now',
      user: profile.name,
      handle: profile.handle,
      avatar: profile.avatar,
    };
    dispatch(addComment({postId, comment}));
    dispatch(
      updatePost({
        id: postId,
        changes: {commentCount: (post?.commentCount ?? 0) + 1},
      }),
    );
    setCommentText('');
    setSubmitting(false);
    showSuccess('Comment added');
  };

  const render_comment: ListRenderItem<IComment> = ({item}) => (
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
        <Text style={styles.sendButtonText}>↑</Text>
      </TouchableOpacity>
    </View>
  );

  if (!post) {
    return (
      <SafeAreaView style={styles.safe}>
        <EmptyState icon="🔍" title="Post not found" text="This post may have been removed." />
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
          keyExtractor={item => item.id}
          renderItem={render_comment}
          ListHeaderComponent={
            <View style={styles.postWrapper}>
              <PostCard post={post} onLike={() => handleLike(post)} />
              <Text style={styles.commentsHeading}>
                {comments.length} comment{comments.length !== 1 ? 's' : ''}
              </Text>
            </View>
          }
          ListEmptyComponent={
            <EmptyState
              icon="💬"
              title="No comments yet"
              text="Be the first to leave a thought."
            />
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
