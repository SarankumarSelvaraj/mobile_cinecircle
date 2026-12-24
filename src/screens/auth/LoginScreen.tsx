/*************************************************
 * CineCircle
 * LoginScreen.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React, { useState, useEffect, useRef } from 'react';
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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigations/navigationParamsList';
import { COLOR, FONT_SIZE, FONT_WEIGHT, ASYNC_STORAGE_KEYS } from '../../configs';
import { useAppDispatch, useToast } from '../../hooks';
import { useLoginMutation } from '../../redux/services/authService';
import { setCredentials } from '../../redux/slices/authSlice';
import { Button } from '../../components/common/Button';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { showError } = useToast();
  const [login, { isLoading }] = useLoginMutation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const passwordRef = useRef<TextInput>(null);

  // Restore remembered email on mount
  useEffect(() => {
    AsyncStorage.getItem(ASYNC_STORAGE_KEYS.rememberedEmail).then(saved => {
      if (saved) {
        setEmail(saved);
        setRememberMe(true);
      }
    });
  }, []);

  const validate = (): boolean => {
    const next: typeof errors = {};
    if (!email.trim()) next.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      next.email = 'Enter a valid email';
    if (!password) next.password = 'Password is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    try {
      const result = await login({ email: email.trim(), password }).unwrap();

      // Persist or clear remembered email based on the toggle
      if (rememberMe) {
        await AsyncStorage.setItem(ASYNC_STORAGE_KEYS.rememberedEmail, email.trim());
      } else {
        await AsyncStorage.removeItem(ASYNC_STORAGE_KEYS.rememberedEmail);
      }

      dispatch(
        setCredentials({
          user: result.data.user,
          accessToken: result.data.accessToken,
        }),
      );
    } catch (err: any) {
      showError(
        err?.data?.error?.message ?? 'Login failed. Check your credentials.',
      );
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
      <Text style={styles.eyebrow}>GOOD TO SEE YOU AGAIN</Text>
      <Text style={styles.title}>Welcome back.</Text>
      <Text style={styles.subtitle}>
        Pick up where your last movie night left off.
      </Text>
    </View>
  );

  const render_form = () => (
    <View style={styles.form}>
      {/* Email field */}
      <View style={styles.field}>
        <Text style={styles.label}>EMAIL</Text>
        <TextInput
          value={email}
          onChangeText={v => {
            setEmail(v);
            if (errors.email) setErrors(e => ({ ...e, email: undefined }));
          }}
          style={[styles.input, errors.email ? styles.inputError : null]}
          placeholder="you@example.com"
          placeholderTextColor={COLOR.textMuted}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        {errors.email && (
          <Text style={styles.errorText}>{errors.email}</Text>
        )}
      </View>

      {/* Password field */}
      <View style={styles.field}>
        <Text style={styles.label}>PASSWORD</Text>
        <View style={styles.passwordRow}>
          <TextInput
            ref={passwordRef}
            value={password}
            onChangeText={v => {
              setPassword(v);
              if (errors.password) setErrors(e => ({ ...e, password: undefined }));
            }}
            style={[styles.input, styles.passwordInput, errors.password ? styles.inputError : null]}
            placeholder="Your password"
            placeholderTextColor={COLOR.textMuted}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={handleLogin}
          />
          <TouchableOpacity
            onPress={() => setShowPassword(v => !v)}
            style={styles.eyeButton}
            hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}>
            <Feather
              name={showPassword ? 'eye-off' : 'eye'}
              size={moderateScale(16)}
              color={COLOR.textMuted}
            />
          </TouchableOpacity>
        </View>
        {errors.password && (
          <Text style={styles.errorText}>{errors.password}</Text>
        )}
      </View>

      {/* Remember Me + Forgot Password */}
      <View style={styles.rememberRow}>
        <TouchableOpacity
          style={styles.rememberToggle}
          onPress={() => setRememberMe(v => !v)}
          activeOpacity={0.7}>
          <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
            {rememberMe && (
              <Feather name="check" size={moderateScale(11)} color={COLOR.bg} />
            )}
          </View>
          <Text style={styles.rememberText}>Remember me</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigation.navigate('ForgotPassword')}
          hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}>
          <Text style={styles.forgotLink}>Forgot password?</Text>
        </TouchableOpacity>
      </View>

      <Button
        title={isLoading ? 'Signing in…' : 'Log in'}
        onPress={handleLogin}
        disabled={isLoading}
        loading={isLoading}
        fullWidth
        size="lg"
        style={styles.submitButton}
      />

      <View style={styles.switchRow}>
        <Text style={styles.switchText}>New to CineCircle? </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={styles.switchLink}>Create an account</Text>
        </TouchableOpacity>
      </View>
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
        {render_form()}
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
    paddingTop: scale(80),
    paddingBottom: scale(40),
    gap: scale(28),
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
    marginTop: scale(8),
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
  forgotLink: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.primary1,
    fontWeight: FONT_WEIGHT.semiBold,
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
  inputError: {
    borderColor: COLOR.error200,
  },
  passwordRow: {
    position: 'relative',
  },
  passwordInput: {
    paddingRight: scale(44),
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
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: scale(-4),
  },
  rememberToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
  },
  checkbox: {
    width: scale(18),
    height: scale(18),
    borderRadius: scale(4),
    borderWidth: 1.5,
    borderColor: COLOR.border,
    backgroundColor: COLOR.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: COLOR.primary1,
    borderColor: COLOR.primary1,
  },
  rememberText: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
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
