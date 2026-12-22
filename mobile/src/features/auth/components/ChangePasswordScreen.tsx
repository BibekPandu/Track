import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { TextField } from '@/components/forms/TextField';
import { ApiError } from '@/lib/api/api-error';
import { useAuth } from '@/lib/auth/AuthProvider';
import { showToast } from '@/lib/notifications/toast';
import { AuthPrimaryButton } from './AuthPrimaryButton';
import { AuthScreenShell } from './AuthScreenShell';
import { getPasswordError } from '../utils/password';

function getErrorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : 'Your password may have changed, but this device could not clear its saved session. Sign in again.';
}

export function ChangePasswordScreen() {
  const { changePassword } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentPasswordError, setCurrentPasswordError] = useState<string | null>(null);
  const [newPasswordError, setNewPasswordError] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(null);

  async function handleSubmit() {
    setCurrentPasswordError(null);
    setNewPasswordError(null);
    setConfirmPasswordError(null);

    if (!currentPassword) {
      setCurrentPasswordError('Enter your current password.');
      return;
    }
    const passwordProblem = getPasswordError(newPassword);
    if (passwordProblem) {
      setNewPasswordError(passwordProblem);
      return;
    }
    if (currentPassword.normalize('NFC') === newPassword.normalize('NFC')) {
      setNewPasswordError('Choose a password different from your current one.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setConfirmPasswordError('The passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await changePassword(currentPassword, newPassword);
    } catch (error) {
      showToast(getErrorMessage(error), 'error');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthScreenShell
      title="Change your password."
      subtitle="For your security, Track will sign you out on all devices after this change."
    >
      <TextField
        label="Current password"
        accessibilityLabel="Current password"
        autoComplete="current-password"
        autoCorrect={false}
        autoCapitalize="none"
        editable={!isSubmitting}
        maxLength={256}
        onChangeText={(value) => {
          setCurrentPassword(value);
          setCurrentPasswordError(null);
        }}
        returnKeyType="next"
        secureTextEntry
        textContentType="password"
        value={currentPassword}
        error={currentPasswordError}
      />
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
            setNewPassword(value);
            setNewPasswordError(null);
          }}
          returnKeyType="next"
          secureTextEntry={!showNewPassword}
          textContentType="newPassword"
          value={newPassword}
          error={newPasswordError}
          trailing={
            <Pressable
              accessibilityLabel={showNewPassword ? 'Hide password' : 'Show password'}
              accessibilityRole="button"
              className="min-h-12 min-w-12 items-center justify-center"
              disabled={isSubmitting}
              onPress={() => setShowNewPassword((visible) => !visible)}
            >
              <Text className="text-sm font-bold text-primary dark:text-primary-dark">
                {showNewPassword ? 'Hide' : 'Show'}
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
        }}
        onSubmitEditing={() => void handleSubmit()}
        returnKeyType="done"
        secureTextEntry
        textContentType="newPassword"
        value={confirmPassword}
        error={confirmPasswordError}
      />

      <AuthPrimaryButton
        label="Update password"
        loadingLabel="Updating password"
        loading={isSubmitting}
        onPress={() => void handleSubmit()}
      />
      <Pressable accessibilityRole="link" onPress={() => router.back()}>
        <Text className="text-center text-sm font-semibold text-primary dark:text-primary-dark">
          Cancel
        </Text>
      </Pressable>
    </AuthScreenShell>
  );
}
