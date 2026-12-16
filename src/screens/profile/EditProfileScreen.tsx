/*************************************************
 * CineCircle
 * EditProfileScreen.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { scale } from 'react-native-size-matters';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MainStackParamList } from '../../navigations/navigationParamsList';
import { COLOR, FONT_SIZE, FONT_WEIGHT } from '../../configs';
import { useAppSelector, useAppDispatch, useToast } from '../../hooks';
import { setProfile } from '../../redux/slices/appSlice';
import { updateUser } from '../../redux/slices/authSlice';
import { useUpdateProfileMutation } from '../../redux/services/socialService';
import { Button } from '../../components/common/Button';
import { GENRES, LANGUAGES } from '../../utils/constants';
import { IProfile } from '../../entities';

type Props = NativeStackScreenProps<MainStackParamList, 'EditProfile'>;

export function EditProfileScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { showSuccess, showError } = useToast();
  const profile = useAppSelector(state => state.app.profile);

  const [updateProfile, { isLoading: apiSaving }] = useUpdateProfileMutation();

  const [name, setName] = useState(profile.name);
  const [handle, setHandle] = useState(profile.handle);
  const [bio, setBio] = useState(profile.bio);
  const [selectedGenres, setSelectedGenres] = useState<string[]>(
    profile.favoriteGenres,
  );
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(
    profile.languages,
  );
  const [errors, setErrors] = useState<{ name?: string; handle?: string }>({});

  const toggleGenre = (genre: string) => {
    setSelectedGenres(prev =>
      prev.includes(genre) ? prev.filter(g => g !== genre) : [...prev, genre],
    );
  };

  const toggleLanguage = (lang: string) => {
    setSelectedLanguages(prev =>
      prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang],
    );
  };

  const validate = (): boolean => {
    const next: typeof errors = {};
    if (!name.trim() || name.length < 2)
      next.name = 'Display name must be at least 2 characters';
    if (!handle.trim() || handle.length < 3)
      next.handle = 'Username must be at least 3 characters';
    else if (!/^[a-z0-9_]+$/.test(handle))
      next.handle = 'Only lowercase letters, numbers, underscores';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    try {
      const result = await updateProfile({
        displayName: name.trim(),
        username: handle.trim(),
        bio: bio.trim(),
      }).unwrap();
      // Sync updated user into Redux
      if (result?.data) {
        dispatch(updateUser(result.data));
      }
      const nextProfile: IProfile = {
        name: name.trim(),
        handle: handle.trim(),
        bio: bio.trim(),
        avatar: name
          .split(' ')
          .map(w => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase(),
        favoriteGenres: selectedGenres,
        languages: selectedLanguages,
      };
      dispatch(setProfile(nextProfile));
      showSuccess('Profile updated');
      navigation.goBack();
    } catch (err: any) {
      showError(err?.data?.error?.message ?? 'Failed to save profile.');
    }
  };

  const render_field = (
    label: string,
    value: string,
    onChange: (v: string) => void,
    options: {
      placeholder?: string;
      error?: string;
      multiline?: boolean;
      maxLength?: number;
    } = {},
  ) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        style={[
          styles.input,
          options.multiline && styles.inputMultiline,
          options.error && styles.inputError,
        ]}
        placeholder={options.placeholder}
        placeholderTextColor={COLOR.textMuted}
        multiline={options.multiline}
        textAlignVertical={options.multiline ? 'top' : 'center'}
        maxLength={options.maxLength}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {options.error && <Text style={styles.errorText}>{options.error}</Text>}
    </View>
  );

  const render_genre_picker = () => (
    <View style={styles.field}>
      <Text style={styles.label}>FAVORITE GENRES</Text>
      <View style={styles.chipGrid}>
        {GENRES.filter(g => g !== 'All films').map(genre => (
          <TouchableOpacity
            key={genre}
            onPress={() => toggleGenre(genre)}
            style={[
              styles.chip,
              selectedGenres.includes(genre) && styles.chipSelected,
            ]}>
            <Text
              style={[
                styles.chipText,
                selectedGenres.includes(genre) && styles.chipTextSelected,
              ]}>
              {genre}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const render_language_picker = () => (
    <View style={styles.field}>
      <Text style={styles.label}>PREFERRED LANGUAGES</Text>
      <View style={styles.chipGrid}>
        {LANGUAGES.filter(l => l !== 'All languages').map(lang => (
          <TouchableOpacity
            key={lang}
            onPress={() => toggleLanguage(lang)}
            style={[
              styles.chip,
              selectedLanguages.includes(lang) && styles.chipSelected,
            ]}>
            <Text
              style={[
                styles.chipText,
                selectedLanguages.includes(lang) && styles.chipTextSelected,
              ]}>
              {lang}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {render_field('DISPLAY NAME', name, v => {
            setName(v);
            if (errors.name) setErrors(e => ({ ...e, name: undefined }));
          }, { placeholder: 'Your display name', error: errors.name, maxLength: 50 })}

          {render_field('USERNAME', handle, v => {
            setHandle(v.toLowerCase().replace(/[^a-z0-9_]/g, ''));
            if (errors.handle) setErrors(e => ({ ...e, handle: undefined }));
          }, { placeholder: 'your_username', error: errors.handle, maxLength: 24 })}

          {render_field('BIO', bio, setBio, {
            placeholder: 'Tell your circle who you are...',
            multiline: true,
            maxLength: 200,
          })}

          {render_genre_picker()}
          {render_language_picker()}

          <Button
            title={apiSaving ? 'Saving…' : 'Save changes'}
            onPress={handleSave}
            disabled={apiSaving}
            loading={apiSaving}
            fullWidth
            size="lg"
            style={styles.saveButton}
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
  field: {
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
  inputMultiline: {
    minHeight: scale(90),
    paddingTop: scale(12),
  },
  inputError: {
    borderColor: COLOR.error200,
  },
  errorText: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.error100,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
  },
  chip: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(7),
    borderRadius: scale(20),
    borderWidth: 1,
    borderColor: COLOR.border,
    backgroundColor: COLOR.surface,
  },
  chipSelected: {
    borderColor: COLOR.primary1,
    backgroundColor: `${COLOR.primary1}22`,
  },
  chipText: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    fontWeight: FONT_WEIGHT.medium,
  },
  chipTextSelected: {
    color: COLOR.primary1,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  saveButton: {
    marginTop: scale(4),
  },
});
