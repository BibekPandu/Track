import { useState } from 'react';
import {
  Pressable,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ApiError } from '@/lib/api/api-error';
import { useAuth } from '@/lib/auth/AuthProvider';

export default function HomeRoute() {
  const { session, signOut } = useAuth();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const [signOutPending, setSignOutPending] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  if (session.status !== 'authenticated' && !signOutPending && !signedOut) {
    return <Redirect href="/" />;
  }

  async function handleSignOut() {
    setSignOutPending(true);
    setSignOutError(null);
    try {
      await signOut();
      setSignedOut(true);
      router.replace('/login');
    } catch (error) {
      setSignedOut(true);
      setSignOutError(
        error instanceof ApiError
          ? `This device is signed out, but server logout failed: ${error.message}`
          : 'This device is signed out, but secure session cleanup could not be confirmed.',
      );
    } finally {
      setSignOutPending(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 justify-center bg-canvas px-6 dark:bg-canvas-dark">
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <View className="mx-auto w-full max-w-md items-start gap-4">
        <View className="mb-4 h-11 w-11 items-center justify-center rounded-2xl bg-primary">
          <View className="h-5 w-0.5 rotate-[32deg] bg-on-primary" />
          <View className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-on-primary bg-primary" />
        </View>
        {signedOut ? (
          <>
            <Text accessibilityRole="header" className="text-3xl font-bold text-ink dark:text-ink-dark">
              You are signed out
            </Text>
            {signOutError && (
              <Text className="text-sm text-error dark:text-error-dark">{signOutError}</Text>
            )}
            <Pressable
              accessibilityRole="button"
              className="mt-2 min-h-[52px] w-full items-center justify-center rounded-xl bg-primary active:opacity-80"
              onPress={() => router.replace('/login')}
            >
              <Text className="text-base font-bold text-on-primary">Go to sign in</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text accessibilityRole="header" className="text-3xl font-bold text-ink dark:text-ink-dark">
              Welcome, {session.status === 'authenticated' ? session.user.name : 'back'}.
            </Text>
            <Text className="text-base text-muted dark:text-muted-dark">
              You are signed in and ready to continue.
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: signOutPending }}
              className="mt-2 min-h-[52px] w-full items-center justify-center rounded-xl bg-primary active:opacity-80 disabled:opacity-60"
              disabled={signOutPending}
              onPress={() => {
                void handleSignOut();
              }}
            >
              <Text className="text-base font-bold text-on-primary">
                {signOutPending ? 'Signing out…' : 'Sign out'}
              </Text>
            </Pressable>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}
