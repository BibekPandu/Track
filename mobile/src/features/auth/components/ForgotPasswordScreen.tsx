import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { TextField } from '@/components/forms/TextField';
import { ApiError } from '@/lib/api/api-error';
import { showToast } from '@/lib/notifications/toast';
import { AuthPrimaryButton } from './AuthPrimaryButton';
import { OtpCodeInput } from './OtpCodeInput';
import { AuthScreenShell } from './AuthScreenShell';
import * as authService from '../services/auth.service';
import { getPasswordError } from '../utils/password';
import { normalizeCustomerPhone, sanitizePhoneInput } from '../utils/phone';

type ResetStep = 'phone' | 'code' | 'password' | 'complete';

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

export function ForgotPasswordScreen() {
  const [step, setStep] = useState<ResetStep>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  async function handleRequestCode() {
    setPhoneError(null);
    setFormError(null);
    const normalizedPhone = normalizeCustomerPhone(phone);
    if (!normalizedPhone) {
      setPhoneError('Enter a valid Nepali mobile number.');
      return;
    }

    setIsSubmitting(true);
    try {
      await authService.requestPasswordResetOtp(normalizedPhone);
      setCode('');
      setStep('code');
    } catch (error) {
      showToast(getErrorMessage(error, 'We could not request a reset code. Try again.'), 'error');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleVerifyCode() {
    setCodeError(null);
    setFormError(null);
    const normalizedPhone = normalizeCustomerPhone(phone);
    if (!normalizedPhone) {
      setStep('phone');
      setPhoneError('Enter a valid Nepali mobile number.');
      return;
    }
    if (!/^\d{6}$/.test(code)) {
      setCodeError('Enter the 6-digit code.');
      return;
    }

    setIsSubmitting(true);
    try {
      const verified = await authService.verifyPasswordResetOtp(normalizedPhone, code);
      setResetToken(verified.resetToken);
      setStep('password');
    } catch (error) {
      showToast(
        getErrorMessage(error, 'We could not verify that code. Check it and try again.'),
        'error',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResetPassword() {
    setPasswordError(null);
    setConfirmPasswordError(null);
    setFormError(null);

    const passwordProblem = getPasswordError(password);
    if (passwordProblem) {
      setPasswordError(passwordProblem);
      return;
    }
    if (password !== confirmPassword) {
      setConfirmPasswordError('The passwords do not match.');
      return;
    }
    if (!resetToken) {
      setFormError('Verify your mobile number before resetting your password.');
      setStep('code');
      return;
    }

    setIsSubmitting(true);
    try {
      await authService.resetPassword(resetToken, password);
      setStep('complete');
    } catch (error) {
      showToast(getErrorMessage(error, 'We could not update your password. Try again.'), 'error');
    } finally {
      setIsSubmitting(false);
    }
  }

  const title =
    step === 'phone'
      ? 'Reset your password.'
      : step === 'code'
        ? 'Enter your code.'
        : step === 'password'
          ? 'Choose a new password.'
          : 'Password updated.';
  const subtitle =
    step === 'phone'
      ? 'Request a verification code for the number linked to your account.'
      : step === 'code'
        ? `If an active account is linked to +977 ${phone}, a code was requested.`
        : step === 'password'
          ? 'Choose a strong password that meets the Track requirements.'
          : 'Sign in with your new password to continue.';

  return (
    <AuthScreenShell title={title} subtitle={subtitle}>
      {step === 'phone' && (
        <TextField
          label="Mobile number"
          accessibilityLabel="Mobile number"
          accessibilityHint="Enter the Nepali mobile number linked to your account."
          autoComplete="tel"
          autoCorrect={false}
          autoCapitalize="none"
          editable={!isSubmitting}
          keyboardType="phone-pad"
          onChangeText={(value) => {
            setPhone(sanitizePhoneInput(value));
            setPhoneError(null);
            setFormError(null);
          }}
          onSubmitEditing={() => void handleRequestCode()}
          returnKeyType="send"
          textContentType="telephoneNumber"
          value={phone}
          error={phoneError}
          leading={
            <View className="flex-row items-center">
              <Text className="text-base font-semibold text-ink dark:text-ink-dark">+977</Text>
              <View className="ml-4 h-6 w-px bg-border dark:bg-border-dark" />
            </View>
          }
        />
      )}

      {step === 'code' && (
        <>
          {__DEV__ && (
            <Text className="text-sm text-muted dark:text-muted-dark">
              For local development, check the backend terminal for the verification code.
            </Text>
          )}
          <OtpCodeInput
            value={code}
            editable={!isSubmitting}
            onSubmitEditing={() => void handleVerifyCode()}
            onChangeText={(value) => {
              setCode(value);
              setCodeError(null);
              setFormError(null);
            }}
            error={codeError}
          />
          <Pressable
            accessibilityRole="button"
            className="self-start py-1"
            disabled={isSubmitting}
            onPress={() => void handleRequestCode()}
          >
            <Text className="text-sm font-semibold text-primary dark:text-primary-dark">
              Resend code
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            className="self-start py-1"
            disabled={isSubmitting}
            onPress={() => {
              setStep('phone');
              setCode('');
              setResetToken(null);
              setFormError(null);
            }}
          >
            <Text className="text-sm font-semibold text-primary dark:text-primary-dark">
              Change mobile number
            </Text>
          </Pressable>
        </>
      )}

      {step === 'password' && (
        <>
          <View>
            <TextField
              label="New password"
              accessibilityLabel="New password"
              autoComplete="new-password"
              autoCorrect={false}
              autoCapitalize="none"
              editable={!isSubmitting}
              maxLength={128}
              onChangeText={(value) => {
                setPassword(value);
                setPasswordError(null);
                setFormError(null);
              }}
              returnKeyType="next"
              secureTextEntry={!showPassword}
              textContentType="newPassword"
              value={password}
              error={passwordError}
              trailing={
                <Pressable
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                  accessibilityRole="button"
                  className="min-h-12 min-w-12 items-center justify-center"
                  disabled={isSubmitting}
                  onPress={() => setShowPassword((visible) => !visible)}
                >
                  <Text className="text-sm font-bold text-primary dark:text-primary-dark">
                    {showPassword ? 'Hide' : 'Show'}
                  </Text>
                </Pressable>
              }
            />
            <Text className="mt-2 text-sm text-muted dark:text-muted-dark">
              Use 8 to 128 characters, with at least one letter and one number.
            </Text>
          </View>
          <TextField
            label="Confirm new password"
            accessibilityLabel="Confirm new password"
            autoComplete="new-password"
            autoCorrect={false}
            autoCapitalize="none"
            editable={!isSubmitting}
            maxLength={128}
            onChangeText={(value) => {
              setConfirmPassword(value);
              setConfirmPasswordError(null);
              setFormError(null);
            }}
            onSubmitEditing={() => void handleResetPassword()}
            returnKeyType="done"
            secureTextEntry
            textContentType="newPassword"
            value={confirmPassword}
            error={confirmPasswordError}
          />
          <Pressable
            accessibilityRole="button"
            className="self-start py-1"
            disabled={isSubmitting}
            onPress={() => {
              setStep('phone');
              setCode('');
              setResetToken(null);
              setFormError(null);
            }}
          >
            <Text className="text-sm font-semibold text-primary dark:text-primary-dark">
              Use a different mobile number
            </Text>
          </Pressable>
        </>
      )}

      {formError && (
        <View
          accessibilityLiveRegion="polite"
          className="rounded-xl bg-error-surface px-4 py-4 dark:bg-error-surface-dark"
        >
          <Text className="text-sm text-error dark:text-error-dark">{formError}</Text>
        </View>
      )}

      {step === 'complete' ? (
        <AuthPrimaryButton label="Back to sign in" onPress={() => router.replace('/login')} />
      ) : (
        <AuthPrimaryButton
          label={
            step === 'phone'
              ? 'Send reset code'
              : step === 'code'
                ? 'Verify code'
                : 'Update password'
          }
          loadingLabel={
            step === 'phone'
              ? 'Sending code'
              : step === 'code'
                ? 'Verifying code'
                : 'Updating password'
          }
          loading={isSubmitting}
          onPress={() => {
            if (step === 'phone') void handleRequestCode();
            else if (step === 'code') void handleVerifyCode();
            else void handleResetPassword();
          }}
        />
      )}

      {step !== 'complete' && (
        <Pressable accessibilityRole="link" onPress={() => router.replace('/login')}>
          <Text className="text-center text-sm font-semibold text-primary dark:text-primary-dark">
            Back to sign in
          </Text>
        </Pressable>
      )}
    </AuthScreenShell>
  );
}
