/*************************************************
 * CineCircle
 * ResetPasswordScreen.tsx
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
import { useToast } from '../../hooks';
import { useResetPasswordMutation } from '../../redux/services/authService';
import { Button } from '../../components/common/Button';

type Props = NativeStackScreenProps<AuthStackParamList, 'ResetPassword'>;

type FormErrors = { password?: string; confirm?: string };

export function ResetPasswordScreen({ route, navigation }: Props) {
  const { token } = route.params;
  const { showError } = useToast();
  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [done, setDone] = useState(false);

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!password) next.password = 'Password is required';
    else if (password.length < 8) next.password = 'At least 8 characters';
    if (!confirm) next.confirm = 'Please confirm your password';
    else if (confirm !== password) next.confirm = 'Passwords do not match';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    try {
      await resetPassword({ token, newPassword: password }).unwrap();
      setDone(true);
    } catch (err: any) {
      showError(
        err?.data?.error?.message ?? 'Reset link is invalid or has expired.',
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

  if (done) {
    return (
      <KeyboardAvoidingView style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {render_brand()}
          <View style={styles.successContainer}>
            <View style={styles.successIcon}>
              <Feather name="check" size={moderateScale(28)} color={COLOR.primary1} />
            </View>
            <Text style={styles.title}>Password updated</Text>
            <Text style={styles.successText}>
              Your password has been reset successfully. You can now log in with
              your new password.
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              style={styles.loginButton}>
              <Text style={styles.loginButtonText}>Go to login</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {render_brand()}

        <View style={styles.heading}>
          <Text style={styles.eyebrow}>PASSWORD RESET</Text>
          <Text style={styles.title}>Choose a new{'\n'}password.</Text>
          <Text style={styles.subtitle}>
            Pick something strong — at least 8 characters.
          </Text>
        </View>

        <View style={styles.form}>
          {/* New password */}
          <View style={styles.field}>
            <Text style={styles.label}>NEW PASSWORD</Text>
            <View style={styles.passwordRow}>
              <TextInput
                value={password}
                onChangeText={v => {
                  setPassword(v);
                  if (errors.password) setErrors(e => ({ ...e, password: undefined }));
                }}
                style={[
                  styles.input,
                  styles.passwordInput,
                  errors.password ? styles.inputError : null,
                ]}
                placeholder="At least 8 characters"
                placeholderTextColor={COLOR.textMuted}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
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

          {/* Confirm password */}
          <View style={styles.field}>
            <Text style={styles.label}>CONFIRM PASSWORD</Text>
            <View style={styles.passwordRow}>
              <TextInput
                value={confirm}
                onChangeText={v => {
                  setConfirm(v);
                  if (errors.confirm) setErrors(e => ({ ...e, confirm: undefined }));
                }}
                style={[
                  styles.input,
                  styles.passwordInput,
                  errors.confirm ? styles.inputError : null,
                ]}
                placeholder="Repeat your password"
                placeholderTextColor={COLOR.textMuted}
                secureTextEntry={!showConfirm}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
              />
              <TouchableOpacity
                onPress={() => setShowConfirm(v => !v)}
                style={styles.eyeButton}
                hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}>
                <Feather
                  name={showConfirm ? 'eye-off' : 'eye'}
                  size={moderateScale(16)}
                  color={COLOR.textMuted}
                />
              </TouchableOpacity>
            </View>
            {errors.confirm && (
              <Text style={styles.errorText}>{errors.confirm}</Text>
            )}
          </View>

          <Button
            title={isLoading ? 'Saving…' : 'Set new password'}
            onPress={handleSubmit}
            disabled={isLoading}
            loading={isLoading}
            fullWidth
            size="lg"
            style={styles.submitButton}
          />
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
  submitButton: {
    marginTop: scale(4),
  },
  // Success state
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: scale(16),
    paddingTop: scale(40),
  },
  successIcon: {
    width: scale(64),
    height: scale(64),
    borderRadius: scale(32),
    backgroundColor: COLOR.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: scale(8),
  },
  successText: {
    fontSize: FONT_SIZE.md,
    color: COLOR.textMuted,
    textAlign: 'center',
    lineHeight: FONT_SIZE.md * 1.6,
  },
  loginButton: {
    marginTop: scale(8),
    backgroundColor: COLOR.primary1,
    paddingHorizontal: scale(28),
    paddingVertical: scale(14),
    borderRadius: scale(10),
  },
  loginButtonText: {
    fontSize: FONT_SIZE.md,
    color: COLOR.bg,
    fontWeight: FONT_WEIGHT.bold,
  },
});
