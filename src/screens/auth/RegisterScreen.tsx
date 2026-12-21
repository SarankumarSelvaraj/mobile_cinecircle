/*************************************************
 * CineCircle
 * RegisterScreen.tsx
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
import { scale, moderateScale } from 'react-native-size-matters';
import Feather from 'react-native-vector-icons/Feather';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigations/navigationParamsList';
import { COLOR, FONT_SIZE, FONT_WEIGHT } from '../../configs';
import { useAppDispatch, useToast } from '../../hooks';
import { useRegisterMutation } from '../../redux/services/authService';
import { setCredentials } from '../../redux/slices/authSlice';
import { Button } from '../../components/common/Button';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

type FormErrors = {
  displayName?: string;
  username?: string;
  email?: string;
  password?: string;
};

export function RegisterScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { showError } = useToast();
  const [register, { isLoading }] = useRegisterMutation();

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!displayName.trim() || displayName.length < 2)
      next.displayName = 'Enter your display name (min 2 characters)';
    if (!username.trim() || username.length < 3)
      next.username = 'Username must be at least 3 characters';
    else if (!/^[a-z0-9_]+$/.test(username))
      next.username = 'Only lowercase letters, numbers and underscores';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      next.email = 'Enter a valid email';
    if (!password || password.length < 8)
      next.password = 'Password must be at least 8 characters';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    try {
      const result = await register({
        displayName: displayName.trim(),
        username: username.trim(),
        email: email.trim(),
        password,
      }).unwrap();
      dispatch(
        setCredentials({
          user: result.data.user,
          accessToken: result.data.accessToken,
        }),
      );
    } catch (err: any) {
      showError(err?.data?.error?.message ?? 'Registration failed. Try again.');
    }
  };

  const render_brand = () => (
    <View style={styles.brand}>
      <View style={styles.brandIcon}>
        <Feather name="film" size={moderateScale(18)} color={COLOR.primary1} />
      </View>
      <Text style={styles.brandName}>
        cine<Text style={styles.brandAccent}>circle</Text>
      </Text>
    </View>
  );

  const render_heading = () => (
    <View style={styles.heading}>
      <Text style={styles.eyebrow}>YOUR NEXT CHAPTER STARTS HERE</Text>
      <Text style={styles.title}>Join the circle.</Text>
      <Text style={styles.subtitle}>
        Create your account and find your film people.
      </Text>
    </View>
  );

  const render_field = (
    label: string,
    value: string,
    onChange: (v: string) => void,
    options: {
      placeholder: string;
      error?: string;
      secure?: boolean;
      prefix?: string;
      keyboard?: 'default' | 'email-address';
      onShowToggle?: () => void;
      showToggle?: boolean;
    },
  ) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputWrapper}>
        {options.prefix && (
          <Text style={styles.inputPrefix}>{options.prefix}</Text>
        )}
        <TextInput
          value={value}
          onChangeText={onChange}
          style={[
            styles.input,
            options.prefix && styles.inputWithPrefix,
            options.error && styles.inputError,
          ]}
          placeholder={options.placeholder}
          placeholderTextColor={COLOR.textMuted}
          secureTextEntry={options.secure && !options.showToggle}
          keyboardType={options.keyboard ?? 'default'}
          autoCapitalize={options.keyboard === 'email-address' ? 'none' : 'none'}
          autoCorrect={false}
        />
        {options.onShowToggle && (
          <TouchableOpacity
            onPress={options.onShowToggle}
            style={styles.eyeButton}
            hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}>
            <Feather
              name={options.showToggle ? 'eye-off' : 'eye'}
              size={moderateScale(16)}
              color={COLOR.textMuted}
            />
          </TouchableOpacity>
        )}
      </View>
      {options.error && (
        <Text style={styles.errorText}>{options.error}</Text>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {render_brand()}
        {render_heading()}

        <View style={styles.form}>
          {render_field('DISPLAY NAME', displayName, v => {
            setDisplayName(v);
            if (errors.displayName) setErrors(e => ({ ...e, displayName: undefined }));
          }, {
            placeholder: 'How should we call you?',
            error: errors.displayName,
          })}

          {render_field('USERNAME', username, v => {
            setUsername(v.toLowerCase().replace(/[^a-z0-9_]/g, ''));
            if (errors.username) setErrors(e => ({ ...e, username: undefined }));
          }, {
            placeholder: 'yourfilmname',
            prefix: '@',
            error: errors.username,
          })}

          {render_field('EMAIL', email, v => {
            setEmail(v);
            if (errors.email) setErrors(e => ({ ...e, email: undefined }));
          }, {
            placeholder: 'you@example.com',
            keyboard: 'email-address',
            error: errors.email,
          })}

          {render_field('PASSWORD', password, v => {
            setPassword(v);
            if (errors.password) setErrors(e => ({ ...e, password: undefined }));
          }, {
            placeholder: 'At least 8 characters',
            secure: true,
            showToggle: showPassword,
            onShowToggle: () => setShowPassword(v => !v),
            error: errors.password,
          })}

          <Button
            title={isLoading ? 'Creating account…' : 'Create account'}
            onPress={handleRegister}
            disabled={isLoading}
            loading={isLoading}
            fullWidth
            size="lg"
            style={styles.submitButton}
          />

          <View style={styles.switchRow}>
            <Text style={styles.switchText}>Already a member? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.switchLink}>Log in</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLOR.bg,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: scale(24),
    paddingTop: scale(72),
    paddingBottom: scale(40),
    gap: scale(24),
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
  },
  brandIcon: {
    width: scale(34),
    height: scale(34),
    borderRadius: scale(10),
    backgroundColor: COLOR.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: moderateScale(22),
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.extraBold,
  },
  brandAccent: {
    color: COLOR.primary1,
  },
  heading: {
    gap: scale(6),
  },
  eyebrow: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.textMuted,
    letterSpacing: 1,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  title: {
    fontSize: FONT_SIZE.xxxl,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.extraBold,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: FONT_SIZE.md,
    color: COLOR.textMuted,
    lineHeight: FONT_SIZE.md * 1.5,
  },
  form: {
    gap: scale(16),
  },
  field: {
    gap: scale(6),
  },
  label: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.textMuted,
    fontWeight: FONT_WEIGHT.semiBold,
    letterSpacing: 0.8,
  },
  inputWrapper: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: COLOR.surface,
    borderWidth: 1,
    borderColor: COLOR.border,
    borderRadius: scale(10),
    paddingHorizontal: scale(14),
    paddingVertical: scale(12),
    fontSize: FONT_SIZE.md,
    color: COLOR.text,
  },
  inputWithPrefix: {
    paddingLeft: scale(28),
  },
  inputPrefix: {
    position: 'absolute',
    left: scale(12),
    fontSize: FONT_SIZE.md,
    color: COLOR.textMuted,
    zIndex: 1,
  },
  inputError: {
    borderColor: COLOR.error200,
  },
  eyeButton: {
    position: 'absolute',
    right: scale(12),
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  errorText: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.error100,
  },
  submitButton: {
    marginTop: scale(4),
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: scale(4),
  },
  switchText: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
  },
  switchLink: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.primary1,
    fontWeight: FONT_WEIGHT.semiBold,
  },
});
