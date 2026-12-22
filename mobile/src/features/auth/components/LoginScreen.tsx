import { useRef, useState } from 'react';
import { Pressable, Text, View, type TextInputInstance } from 'react-native';
import { router } from 'expo-router';
import { TextField } from '@/components/forms/TextField';
import { AuthPrimaryButton } from './AuthPrimaryButton';
import { AuthScreenShell } from './AuthScreenShell';
import { useLogin } from '../hooks/useLogin';
import { normalizeCustomerPhone, sanitizePhoneInput } from '../utils/phone';

export function LoginScreen() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const phoneInputRef = useRef<TextInputInstance>(null);
  const passwordInputRef = useRef<TextInputInstance>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const { isSubmitting, submit } = useLogin();

  async function handleSubmit() {
    setPhoneError(null);
    setPasswordError(null);

    const normalizedPhone = normalizeCustomerPhone(phone);
    if (!normalizedPhone) {
      setPhoneError('Enter a valid Nepali mobile number.');
      phoneInputRef.current?.focus();
      return;
    }
    if (password.length === 0) {
      setPasswordError('Enter your password.');
      passwordInputRef.current?.focus();
      return;
    }

    await submit(normalizedPhone, password);
  }

  return (
    <AuthScreenShell
      title="Find your way back to the trail."
      subtitle="Sign in to continue your Track experience."
    >
      <TextField
        label="Mobile number"
        accessibilityLabel="Mobile number"
        accessibilityHint="Enter your Nepali mobile number without the country code."
        autoComplete="tel"
        autoCorrect={false}
        autoCapitalize="none"
        keyboardType="phone-pad"
        onChangeText={(value) => {
          setPhone(sanitizePhoneInput(value));
          setPhoneError(null);
        }}
        onSubmitEditing={() => passwordInputRef.current?.focus()}
        inputRef={phoneInputRef}
        returnKeyType="next"
        textContentType="telephoneNumber"
        value={phone}
        error={phoneError}
        leading={
          <View className="flex-row items-center">
            <Text
              accessibilityLabel="Nepal country code"
              className="text-base font-semibold text-ink dark:text-ink-dark"
            >
              +977
            </Text>
            <View className="ml-4 h-6 w-px bg-border dark:bg-border-dark" />
          </View>
        }
      />

      <View>
        <TextField
          label="Password"
          accessibilityLabel="Password"
          autoComplete="current-password"
          autoCorrect={false}
          autoCapitalize="none"
          maxLength={256}
          onChangeText={(value) => {
            setPassword(value);
            setPasswordError(null);
          }}
          onSubmitEditing={() => {
            void handleSubmit();
          }}
          inputRef={passwordInputRef}
          returnKeyType="go"
          secureTextEntry={!showPassword}
          textContentType="password"
          value={password}
          error={passwordError}
          trailing={
            <Pressable
              accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              accessibilityRole="button"
              accessibilityState={{ disabled: isSubmitting }}
              className="min-h-12 min-w-12 items-center justify-center active:opacity-80 disabled:opacity-60"
              disabled={isSubmitting}
              onPress={() => setShowPassword((visible) => !visible)}
            >
              <Text className="text-sm font-bold text-primary dark:text-primary-dark">
                {showPassword ? 'Hide' : 'Show'}
              </Text>
            </Pressable>
          }
        />
        <Pressable
          accessibilityRole="link"
          className="mt-3 self-end py-1"
          onPress={() => router.push('/forgot-password')}
        >
          <Text className="text-sm font-semibold text-primary dark:text-primary-dark">
            Forgot password?
          </Text>
        </Pressable>
      </View>

      <AuthPrimaryButton
        label="Sign in"
        loadingLabel="Signing in"
        loading={isSubmitting}
        onPress={() => void handleSubmit()}
      />

      <Text className="-mt-2 text-center text-sm text-muted dark:text-muted-dark">
        Use the mobile number linked to your Track account.
      </Text>
      <View className="flex-row justify-center gap-1">
        <Text className="text-sm text-muted dark:text-muted-dark">New to Track?</Text>
        <Pressable accessibilityRole="link" onPress={() => router.push('/register')}>
          <Text className="text-sm font-semibold text-primary dark:text-primary-dark">
            Create an account
          </Text>
        </Pressable>
      </View>
    </AuthScreenShell>
  );
}
