/*************************************************
 * CineCircle
 * PostCard.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Pressable,
} from 'react-native';
import { scale, moderateScale } from 'react-native-size-matters';
import Feather from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { COLOR, FONT_SIZE, FONT_WEIGHT } from '../../configs';
import { IPost } from '../../entities';
import { Avatar } from '../common/Avatar';
import { useAppSelector, useAppDispatch, useToast } from '../../hooks';
import { updatePost, removePost } from '../../redux/slices/appSlice';
import { MainStackParamList } from '../../navigations/navigationParamsList';
import { formatRelativeTime } from '../../utils/helpers';

type PostCardProps = {
  post: IPost;
  onLike?: () => void;
  onComment?: () => void;
  showCommentPreview?: boolean;
};

export function PostCard({
  post,
  onLike,
  onComment,
  showCommentPreview = false,
}: PostCardProps) {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const dispatch = useAppDispatch();
  const { showSuccess, showError } = useToast();
  const profile = useAppSelector(state => state.app.profile);
  const authUser = useAppSelector(state => state.auth.user);

  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(post.text);
  const [menuOpen, setMenuOpen] = useState(false);

  // Live API returns author object; seed data uses flat fields — support both.
  const displayName = post.author?.displayName || post.user || '';
  const username = post.author?.username || post.handle || '';
  const avatarUrl = post.author?.avatarUrl || '';
  // createdAt from the API is an ISO timestamp; seed data pre-formats it as "18 min ago"
  const timeLabel = post.time || (post.createdAt ? formatRelativeTime(post.createdAt) : '');
  const initials = avatarUrl
    ? ''
    : (post.avatar || displayName.slice(0, 2)).toUpperCase();
  const isOwner =
    username === profile.handle ||
    username === authUser?.username;

  const handleLike = () => {
    if (onLike) onLike();
  };

  const handleComment = () => {
    if (onComment) {
      onComment();
    } else {
      navigation.navigate('PostDetail', { postId: post.id });
    }
  };

  const handleSaveEdit = () => {
    if (!editText.trim()) return;
    dispatch(updatePost({ id: post.id, changes: { text: editText.trim() } }));
    setEditing(false);
    showSuccess('Post updated');
  };

  const handleDelete = () => {
    dispatch(removePost(post.id));
    setMenuOpen(false);
    showSuccess('Post deleted');
  };

  const render_header = () => (
    <View style={styles.header}>
      <TouchableOpacity
        onPress={() => navigation.navigate('UserProfile', { username })}
        style={styles.authorRow}>
        <Avatar initials={initials} hue={username.length % 6} size={32} />
        <View>
          <Text style={styles.authorName}>{displayName}</Text>
          <Text style={styles.authorHandle}>@{username}{timeLabel ? ` · ${timeLabel}` : ''}</Text>
        </View>
      </TouchableOpacity>
      {isOwner && (
        <TouchableOpacity
          onPress={() => setMenuOpen(true)}
          hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
          accessibilityLabel="Post options">
          <Feather name="more-horizontal" size={moderateScale(18)} color={COLOR.textMuted} />
        </TouchableOpacity>
      )}
    </View>
  );

  const render_body = () => {
    if (editing) {
      return (
        <View style={styles.editContainer}>
          <TextInput
            value={editText}
            onChangeText={setEditText}
            style={styles.editInput}
            multiline
            autoFocus
            placeholderTextColor={COLOR.textMuted}
          />
          <View style={styles.editActions}>
            <TouchableOpacity
              onPress={() => setEditing(false)}
              style={styles.editCancel}>
              <Text style={styles.editCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSaveEdit}
              style={styles.editSave}>
              <Text style={styles.editSaveText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }
    return <Text style={styles.text}>{post.text}</Text>;
  };

  const render_actions = () => (
    <View style={styles.actions}>
      <TouchableOpacity onPress={handleLike} style={styles.actionButton}>
        <Feather
          name="heart"
          size={moderateScale(18)}
          color={post.liked ? COLOR.error200 : COLOR.textMuted}
        />
        <Text style={[styles.actionCount, post.liked && styles.actionCountLiked]}>
          {post.likes}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={handleComment} style={styles.actionButton}>
        <Feather name="message-circle" size={moderateScale(18)} color={COLOR.textMuted} />
        <Text style={styles.actionCount}>{post.commentCount ?? post.comments}</Text>
      </TouchableOpacity>
    </View>
  );

  const render_menu = () => (
    <Modal
      visible={menuOpen}
      transparent
      animationType="fade"
      onRequestClose={() => setMenuOpen(false)}>
      <Pressable style={styles.overlay} onPress={() => setMenuOpen(false)}>
        <View style={styles.menu}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              setMenuOpen(false);
              setEditing(true);
            }}>
            <Feather name="edit-2" size={moderateScale(15)} color={COLOR.text} />
            <Text style={styles.menuItemText}>Edit post</Text>
          </TouchableOpacity>
          <View style={styles.menuDivider} />
          <TouchableOpacity style={styles.menuItem} onPress={handleDelete}>
            <Feather name="trash-2" size={moderateScale(15)} color={COLOR.error100} />
            <Text style={[styles.menuItemText, styles.menuItemDanger]}>
              Delete post
            </Text>
          </TouchableOpacity>
        </View>
      </Pressable>
    </Modal>
  );

  return (
    <View style={styles.container}>
      {render_header()}
      {render_body()}
      {render_actions()}
      {render_menu()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLOR.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLOR.border,
    paddingHorizontal: scale(16),
    paddingVertical: scale(12),
    gap: scale(10),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  authorRow: {
    flexDirection: 'row',
    gap: scale(10),
    alignItems: 'center',
    flex: 1,
  },
  authorName: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  authorHandle: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.textMuted,
  },
  text: {
    fontSize: FONT_SIZE.md,
    color: COLOR.text,
    lineHeight: FONT_SIZE.md * 1.6,
  },
  editContainer: {
    gap: scale(8),
  },
  editInput: {
    backgroundColor: COLOR.bg,
    borderWidth: 1,
    borderColor: COLOR.border,
    borderRadius: scale(8),
    padding: scale(10),
    color: COLOR.text,
    fontSize: FONT_SIZE.md,
    minHeight: scale(80),
    textAlignVertical: 'top',
  },
  editActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: scale(8),
  },
  editCancel: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
  },
  editCancelText: {
    color: COLOR.textMuted,
    fontSize: FONT_SIZE.sm,
  },
  editSave: {
    paddingHorizontal: scale(14),
    paddingVertical: scale(6),
    backgroundColor: COLOR.primary1,
    borderRadius: scale(6),
  },
  editSaveText: {
    color: COLOR.bg,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  actions: {
    flexDirection: 'row',
    gap: scale(18),
    paddingTop: scale(4),
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(5),
  },
  actionCount: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
  },
  actionCountLiked: {
    color: COLOR.error100,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  menu: {
    backgroundColor: COLOR.surface,
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLOR.border,
    padding: scale(8),
    paddingBottom: scale(32),
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(12),
    paddingVertical: scale(14),
    paddingHorizontal: scale(16),
    borderRadius: scale(8),
  },
  menuItemText: {
    fontSize: FONT_SIZE.md,
    color: COLOR.text,
  },
  menuItemDanger: {
    color: COLOR.error100,
  },
  menuDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLOR.border,
    marginHorizontal: scale(8),
  },
});
