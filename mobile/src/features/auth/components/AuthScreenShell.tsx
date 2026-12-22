import type { PropsWithChildren } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TrackBrandMark } from '@/components/brand/TrackBrandMark';

interface AuthScreenShellProps {
  title: string;
  subtitle: string;
}

export function AuthScreenShell({
  title,
  subtitle,
  children,
}: PropsWithChildren<AuthScreenShellProps>) {
  const isDark = useColorScheme() === 'dark';

  return (
    <SafeAreaView className="flex-1 bg-canvas dark:bg-canvas-dark">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <ScrollView
          className="flex-1"
          contentContainerClassName="grow justify-center"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="none"
        >
          <View className="mx-auto w-full max-w-md px-6 py-10">
            <View className="mb-10 flex-row items-center gap-2">
              <TrackBrandMark size={40} />
              <Text className="text-sm font-extrabold tracking-[2.4px] text-ink dark:text-ink-dark">
                TRACK
              </Text>
            </View>

            <View className="mb-8">
              <Text
                accessibilityRole="header"
                className="max-w-sm text-4xl font-bold tracking-tight text-ink dark:text-ink-dark"
              >
                {title}
              </Text>
              <Text className="mt-4 text-base text-muted dark:text-muted-dark">{subtitle}</Text>
            </View>

            <View className="gap-6">{children}</View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
