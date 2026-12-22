import { ActivityIndicator, Pressable, Text, View, useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/theme';

interface SessionStatusScreenProps {
  message: string;
  loading?: boolean;
  onRetry?: () => void;
  onSignIn?: () => void;
}

export function SessionStatusScreen({
  message,
  loading = false,
  onRetry,
  onSignIn,
}: SessionStatusScreenProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = COLORS[scheme];

  return (
    <SafeAreaView className="flex-1 justify-center bg-canvas px-6 dark:bg-canvas-dark">
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <View className="mx-auto w-full max-w-md items-center gap-4">
        {loading && <ActivityIndicator color={colors.primary} size="large" />}
        <Text
          accessibilityRole="header"
          className="text-center text-2xl font-bold text-ink dark:text-ink-dark"
        >
          {loading ? 'One moment' : 'We could not restore your session'}
        </Text>
        <Text accessibilityLiveRegion="polite" className="text-center text-base text-muted dark:text-muted-dark">
          {message}
        </Text>
        {onRetry && (
          <Pressable
            accessibilityRole="button"
            className="mt-2 min-h-[52px] w-full items-center justify-center rounded-xl bg-primary active:opacity-80"
            onPress={onRetry}
          >
            <Text className="text-base font-bold text-on-primary">Try again</Text>
          </Pressable>
        )}
        {onSignIn && (
          <Pressable
            accessibilityRole="button"
            className="min-h-12 w-full items-center justify-center active:opacity-80"
            onPress={onSignIn}
          >
            <Text className="text-base font-semibold text-primary dark:text-primary-dark">
              Go to sign in
            </Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}
