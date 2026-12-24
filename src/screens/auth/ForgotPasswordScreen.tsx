/*************************************************
 * CineCircle
 * ForgotPasswordScreen.tsx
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
import { useForgotPasswordMutation } from '../../redux/services/authService';
import { Button } from '../../components/common/Button';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export function ForgotPasswordScreen({ navigation }: Props) {
  const { showError } = useToast();
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const validate = (): boolean => {
    if (!email.trim()) {
      setEmailError('Email is required');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('Enter a valid email address');
      return false;
    }
    setEmailError('');
    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    try {
      await forgotPassword({ email: email.trim() }).unwrap();
      setSubmitted(true);
    } catch (err: any) {
      // Surface generic message to avoid confirming whether an email is registered
      showError(err?.data?.error?.message ?? 'Something went wrong. Please try again.');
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

  if (submitted) {
    return (
      <KeyboardAvoidingView style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {render_brand()}

          <View style={styles.successContainer}>
            <View style={styles.successIcon}>
              <Feather name="mail" size={moderateScale(28)} color={COLOR.primary1} />
            </View>
            <Text style={styles.title}>Check your inbox</Text>
            <Text style={styles.successText}>
              If <Text style={styles.successEmail}>{email.trim()}</Text> is registered,
              you'll receive a password reset link shortly. Check your spam folder
              if it doesn't arrive within a few minutes.
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              style={styles.backButton}>
              <Feather name="arrow-left" size={moderateScale(14)} color={COLOR.primary1} />
              <Text style={styles.backButtonText}>Back to login</Text>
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
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backRow}
            hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}>
            <Feather name="arrow-left" size={moderateScale(16)} color={COLOR.textMuted} />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
          <Text style={styles.eyebrow}>PASSWORD RESET</Text>
          <Text style={styles.title}>Forgot your{'\n'}password?</Text>
          <Text style={styles.subtitle}>
            Enter the email address linked to your account and we'll send you
            a reset link.
          </Text>
        </View>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>EMAIL</Text>
            <TextInput
              value={email}
              onChangeText={v => {
                setEmail(v);
                if (emailError) setEmailError('');
              }}
              style={[styles.input, emailError ? styles.inputError : null]}
              placeholder="you@example.com"
              placeholderTextColor={COLOR.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />
            {!!emailError && (
              <Text style={styles.errorText}>{emailError}</Text>
            )}
          </View>

          <Button
            title={isLoading ? 'Sending…' : 'Send reset link'}
            onPress={handleSubmit}
            disabled={isLoading}
            loading={isLoading}
            fullWidth
            size="lg"
            style={styles.submitButton}
          />

          <View style={styles.switchRow}>
            <Text style={styles.switchText}>Remember your password? </Text>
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
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
    marginBottom: scale(12),
  },
  backText: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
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
  successEmail: {
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
    marginTop: scale(8),
  },
  backButtonText: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.primary1,
    fontWeight: FONT_WEIGHT.semiBold,
  },
});
