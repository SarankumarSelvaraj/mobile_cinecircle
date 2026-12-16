/*************************************************
 * CineCircle
 * WriteReviewScreen.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import {scale, moderateScale} from 'react-native-size-matters';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {SafeAreaView} from 'react-native-safe-area-context';
import {MainStackParamList} from '../../navigations/navigationParamsList';
import {COLOR, FONT_SIZE, FONT_WEIGHT} from '../../configs';
import {useAppSelector, useAppDispatch, useToast} from '../../hooks';
import {addReview, updateReview} from '../../redux/slices/appSlice';
import {RatingInput} from '../../components/common/Rating';
import {Button} from '../../components/common/Button';
import {generateId} from '../../utils/helpers';
import {movies as seedMovies} from '../../utils/storeData';
import {IReview} from '../../entities';

type Props = NativeStackScreenProps<MainStackParamList, 'WriteReview'>;

export function WriteReviewScreen({route, navigation}: Props) {
  const {
    movieId,
    providerMovieId,
    existingReviewId,
    existingRating,
    existingTitle,
    existingBody,
    existingSpoiler,
  } = route.params;

  const dispatch = useAppDispatch();
  const {showSuccess, showError} = useToast();
  const profile = useAppSelector(state => state.app.profile);
  const authUser = useAppSelector(state => state.auth.user);

  const isEditing = !!existingReviewId;
  const movie = seedMovies.find(m => m.id === movieId);

  const [rating, setRating] = useState(existingRating ?? 0);
  const [title, setTitle] = useState(existingTitle ?? '');
  const [body, setBody] = useState(existingBody ?? '');
  const [spoiler, setSpoiler] = useState(existingSpoiler ?? false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{rating?: string; body?: string}>({});

  const validate = (): boolean => {
    const next: typeof errors = {};
    if (rating === 0) next.rating = 'Please select a rating';
    if (!body.trim() || body.trim().length < 10)
      next.body = 'Write at least 10 characters';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);

    try {
      if (isEditing && existingReviewId) {
        dispatch(
          updateReview({
            id: existingReviewId,
            changes: {rating, title, body, containsSpoilers: spoiler, spoiler},
          }),
        );
        showSuccess('Review updated');
      } else {
        const newReview: IReview = {
          _id: generateId(),
          id: generateId(),
          userId: {
            username: profile.handle,
            displayName: profile.name,
          },
          movieId,
          providerMovieId,
          rating,
          title,
          body,
          containsSpoilers: spoiler,
          spoiler,
          createdAt: 'Just now',
          updatedAt: 'Just now',
          user: profile.name,
          handle: profile.handle,
          avatar: profile.avatar,
        };
        dispatch(addReview(newReview));
        showSuccess('Review published');
      }
      navigation.goBack();
    } catch (err: any) {
      showError('Failed to save review. Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>

          {movie && (
            <View style={styles.movieBanner}>
              <Text style={styles.movieBannerTitle}>{movie.title}</Text>
              <Text style={styles.movieBannerYear}>{movie.year}</Text>
            </View>
          )}

          <View style={styles.section}>
            <RatingInput value={rating} onChange={setRating} />
            {errors.rating && (
              <Text style={styles.errorText}>{errors.rating}</Text>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>REVIEW TITLE (optional)</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              style={styles.input}
              placeholder="Give your review a headline..."
              placeholderTextColor={COLOR.textMuted}
              maxLength={100}
              returnKeyType="next"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>YOUR REVIEW *</Text>
            <TextInput
              value={body}
              onChangeText={v => {
                setBody(v);
                if (errors.body) setErrors(e => ({...e, body: undefined}));
              }}
              style={[
                styles.input,
                styles.bodyInput,
                errors.body && styles.inputError,
              ]}
              placeholder="What did this film mean to you? What stayed with you?"
              placeholderTextColor={COLOR.textMuted}
              multiline
              textAlignVertical="top"
              maxLength={2000}
            />
            <Text style={styles.charCount}>{body.length} / 2000</Text>
            {errors.body && (
              <Text style={styles.errorText}>{errors.body}</Text>
            )}
          </View>

          <View style={styles.spoilerRow}>
            <View>
              <Text style={styles.spoilerLabel}>Contains spoilers</Text>
              <Text style={styles.spoilerHint}>
                Hide the review by default for other readers
              </Text>
            </View>
            <Switch
              value={spoiler}
              onValueChange={setSpoiler}
              trackColor={{false: COLOR.border, true: `${COLOR.primary1}66`}}
              thumbColor={spoiler ? COLOR.primary1 : COLOR.grey600}
            />
          </View>

          <Button
            title={
              submitting
                ? 'Saving…'
                : isEditing
                ? 'Update review'
                : 'Publish review'
            }
            onPress={handleSubmit}
            disabled={submitting}
            loading={submitting}
            fullWidth
            size="lg"
            style={styles.submitButton}
          />
        </ScrollView>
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
  scroll: {
    paddingHorizontal: scale(16),
    paddingVertical: scale(16),
    gap: scale(20),
  },
  movieBanner: {
    backgroundColor: COLOR.surface,
    borderRadius: scale(10),
    borderWidth: 1,
    borderColor: COLOR.border,
    padding: scale(14),
    gap: scale(2),
  },
  movieBannerTitle: {
    fontSize: FONT_SIZE.lg,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.bold,
  },
  movieBannerYear: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
  },
  section: {
    gap: scale(8),
  },
  label: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.textMuted,
    fontWeight: FONT_WEIGHT.semiBold,
    letterSpacing: 0.8,
  },
  input: {
    backgroundColor: COLOR.surface,
    borderWidth: 1,
    borderColor: COLOR.border,
    borderRadius: scale(10),
    paddingHorizontal: scale(14),
    paddingVertical: scale(12),
    fontSize: FONT_SIZE.md,
    color: COLOR.text,
  },
  bodyInput: {
    minHeight: scale(140),
  },
  inputError: {
    borderColor: COLOR.error200,
  },
  charCount: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.textMuted,
    textAlign: 'right',
  },
  errorText: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.error100,
  },
  spoilerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLOR.surface,
    borderRadius: scale(10),
    borderWidth: 1,
    borderColor: COLOR.border,
    padding: scale(14),
  },
  spoilerLabel: {
    fontSize: FONT_SIZE.md,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.medium,
  },
  spoilerHint: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.textMuted,
    marginTop: scale(2),
  },
  submitButton: {
    marginTop: scale(4),
  },
});
