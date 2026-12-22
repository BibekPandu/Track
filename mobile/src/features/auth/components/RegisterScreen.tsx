import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { TextField } from '@/components/forms/TextField';
import { ApiError } from '@/lib/api/api-error';
import { useAuth } from '@/lib/auth/AuthProvider';
import { showToast } from '@/lib/notifications/toast';
import { AuthPrimaryButton } from './AuthPrimaryButton';
import { OtpCodeInput } from './OtpCodeInput';
import { AuthScreenShell } from './AuthScreenShell';
import * as authService from '../services/auth.service';
import { getPasswordError } from '../utils/password';
import { normalizeCustomerPhone, sanitizePhoneInput } from '../utils/phone';

type RegisterStep = 'phone' | 'code' | 'details';

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

export function RegisterScreen() {
  const { createAccount } = useAuth();
  const [step, setStep] = useState<RegisterStep>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [signupToken, setSignupToken] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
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
      await authService.requestSignupOtp(normalizedPhone);
      setCode('');
      setStep('code');
    } catch (error) {
      showToast(getErrorMessage(error, 'We could not send a verification code. Try again.'), 'error');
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
      const verified = await authService.verifySignupOtp(normalizedPhone, code);
      setSignupToken(verified.signupToken);
      setStep('details');
    } catch (error) {
      showToast(
        getErrorMessage(error, 'We could not verify that code. Check it and try again.'),
        'error',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCreateAccount() {
    setNameError(null);
    setPasswordError(null);
    setConfirmPasswordError(null);
    setFormError(null);

    const cleanName = name.trim();
    const passwordProblem = getPasswordError(password);
    if (!cleanName) {
      setNameError('Enter your name.');
      return;
    }
    if (cleanName.length > 100) {
      setNameError('Use no more than 100 characters.');
      return;
    }
    if (passwordProblem) {
      setPasswordError(passwordProblem);
      return;
    }
    if (password !== confirmPassword) {
      setConfirmPasswordError('The passwords do not match.');
      return;
    }
    if (!signupToken) {
      setFormError('Verify your mobile number before creating your account.');
      setStep('code');
      return;
    }

    setIsSubmitting(true);
    try {
      await createAccount(signupToken, cleanName, password);
    } catch (error) {
      showToast(
        getErrorMessage(
          error,
          'Your account may have been created, but this device could not save the secure session. Sign in with your new details.',
        ),
        'error',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const title =
    step === 'phone'
      ? 'Create your Track account.'
      : step === 'code'
      ? 'Enter your code.'
        : 'Finish setting up your account.';
  const subtitle =
    step === 'phone'
      ? 'Start with the Nepali mobile number you want to use with Track.'
      : step === 'code'
        ? __DEV__
          ? `Use the 6-digit verification code printed in the backend terminal for +977 ${phone}.`
          : `Enter the 6-digit verification code for +977 ${phone}.`
        : 'Add your name and choose a secure password.';

  return (
    <AuthScreenShell title={title} subtitle={subtitle}>
      {step === 'phone' && (
        <TextField
          label="Mobile number"
          accessibilityLabel="Mobile number"
          accessibilityHint="Enter your Nepali mobile number without the country code."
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
              setSignupToken(null);
              setCode('');
              setFormError(null);
            }}
          >
            <Text className="text-sm font-semibold text-primary dark:text-primary-dark">
              Change mobile number
            </Text>
          </Pressable>
        </>
      )}

      {step === 'details' && (
        <>
          <TextField
            label="Your name"
            accessibilityLabel="Your name"
            autoComplete="name"
            autoCapitalize="words"
            editable={!isSubmitting}
            maxLength={100}
            onChangeText={(value) => {
              setName(value);
              setNameError(null);
              setFormError(null);
            }}
            returnKeyType="next"
            value={name}
            error={nameError}
          />
          <View>
            <TextField
              label="Password"
              accessibilityLabel="Password"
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
            label="Confirm password"
            accessibilityLabel="Confirm password"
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
            onSubmitEditing={() => void handleCreateAccount()}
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
              setSignupToken(null);
              setCode('');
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

      <AuthPrimaryButton
        label={
          step === 'phone'
            ? 'Send verification code'
            : step === 'code'
              ? 'Verify code'
              : 'Create account'
        }
        loadingLabel={
          step === 'phone'
            ? 'Sending code'
            : step === 'code'
              ? 'Verifying code'
              : 'Creating account'
        }
        loading={isSubmitting}
        onPress={() => {
          if (step === 'phone') void handleRequestCode();
          else if (step === 'code') void handleVerifyCode();
          else void handleCreateAccount();
        }}
      />

      <View className="flex-row justify-center gap-1">
        <Text className="text-sm text-muted dark:text-muted-dark">Already have an account?</Text>
        <Pressable accessibilityRole="link" onPress={() => router.replace('/login')}>
          <Text className="text-sm font-semibold text-primary dark:text-primary-dark">Sign in</Text>
        </Pressable>
      </View>
    </AuthScreenShell>
  );
}
