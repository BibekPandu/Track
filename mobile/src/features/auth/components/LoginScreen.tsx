import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  useColorScheme,
  type TextInputInstance,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextField } from '@/components/forms/TextField';
import { COLORS } from '@/constants/theme';
import { useLogin } from '../hooks/useLogin';
import { normalizeCustomerPhone, sanitizePhoneInput } from '../utils/phone';

export function LoginScreen() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = COLORS[scheme];
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const phoneInputRef = useRef<TextInputInstance>(null);
  const passwordInputRef = useRef<TextInputInstance>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const { isSubmitting, error: loginError, submit, clearError } = useLogin();

  async function handleSubmit() {
    setPhoneError(null);
    setPasswordError(null);
    clearError();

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

    if (await submit(normalizedPhone, password)) router.replace('/home');
  }

  return (
    <SafeAreaView className="flex-1 bg-canvas dark:bg-canvas-dark">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <ScrollView
          className="flex-1"
          contentContainerClassName="grow justify-center"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        >
          <View className="mx-auto w-full max-w-md px-6 py-10">
            <View className="mb-10 flex-row items-center gap-2">
              <View
                accessible={false}
                className="h-9 w-9 items-center justify-center rounded-xl bg-primary"
              >
                <View className="h-5 w-0.5 rotate-[32deg] bg-on-primary" />
                <View className="absolute right-2 top-1.5 h-2 w-2 rounded-full border-2 border-on-primary bg-primary" />
              </View>
              <Text className="text-sm font-extrabold tracking-[2.4px] text-ink dark:text-ink-dark">
                TRACK
              </Text>
            </View>

            <View className="mb-8">
              <Text
                accessibilityRole="header"
                className="max-w-sm text-4xl font-bold tracking-tight text-ink dark:text-ink-dark"
              >
                Find your way back to the trail.
              </Text>
              <Text className="mt-4 text-base text-muted dark:text-muted-dark">
                Sign in to continue your Track experience.
              </Text>
            </View>

            <View className="gap-6">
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
                  clearError();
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
                  clearError();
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

              {loginError && (
                <View
                  accessibilityLiveRegion="polite"
                  className="rounded-xl bg-error-surface px-4 py-4 dark:bg-error-surface-dark"
                >
                  <Text className="text-sm text-error dark:text-error-dark">{loginError}</Text>
                </View>
              )}

              <Pressable
                accessibilityLabel={isSubmitting ? 'Signing in' : 'Sign in'}
                accessibilityRole="button"
                accessibilityState={{ disabled: isSubmitting }}
                className="min-h-14 items-center justify-center rounded-2xl bg-primary px-6 active:opacity-80 disabled:opacity-60"
                disabled={isSubmitting}
                onPress={() => {
                  void handleSubmit();
                }}
              >
                {isSubmitting ? (
                  <ActivityIndicator color={colors.onPrimary} />
                ) : (
                  <Text className="text-base font-bold text-on-primary">Sign in</Text>
                )}
              </Pressable>

              <Text className="-mt-2 text-center text-sm text-muted dark:text-muted-dark">
                Use the mobile number linked to your Track account.
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
