import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useColorScheme,
  type ScrollViewInstance,
} from 'react-native';
import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ConfirmActionModal } from '@/components/feedback/ConfirmActionModal';
import { TrackBrandMark } from '@/components/brand/TrackBrandMark';
import { ApiError } from '@/lib/api/api-error';
import { useAuth } from '@/lib/auth/AuthProvider';
import { showToast } from '@/lib/notifications/toast';
import { TrailBottomNavigation, type HomeTab } from '@/features/home/components/TrailBottomNavigation';
import { TrailEmptyState } from '@/features/home/components/TrailEmptyState';

export default function HomeRoute() {
  const { session, signOut, signOutAll } = useAuth();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const [activeTab, setActiveTab] = useState<HomeTab>('explore');
  const [confirmation, setConfirmation] = useState<'device' | 'all' | null>(null);
  const [signOutPending, setSignOutPending] = useState(false);
  const [signOutAllPending, setSignOutAllPending] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  const [recordingNotice, setRecordingNotice] = useState(false);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const tabOpacity = useRef(new Animated.Value(1)).current;
  const hasSelectedTab = useRef(false);

  useEffect(() => {
    if (!hasSelectedTab.current) {
      hasSelectedTab.current = true;
      return;
    }

    tabOpacity.setValue(0);
    const transition = Animated.timing(tabOpacity, {
      toValue: 1,
      duration: 160,
      useNativeDriver: true,
    });
    transition.start();
    return () => transition.stop();
  }, [activeTab, tabOpacity]);

  if (
    session.status !== 'authenticated' &&
    !signOutPending &&
    !signOutAllPending &&
    !signedOut
  ) {
    return <Redirect href="/" />;
  }

  async function handleSignOut() {
    setSignOutPending(true);
    try {
      await signOut();
      setSignedOut(true);
    } catch (error) {
      setSignedOut(true);
      showToast(
        error instanceof ApiError
          ? `Signed out on this device, but server logout failed: ${error.message}`
          : 'This device was signed out, but secure session cleanup could not be confirmed.',
        'error',
      );
    } finally {
      setConfirmation(null);
      router.replace('/login');
      setSignOutPending(false);
    }
  }

  async function handleSignOutAll() {
    setSignOutAllPending(true);
    try {
      await signOutAll();
      setSignedOut(true);
      router.replace('/login');
    } catch (error) {
      showToast(
        error instanceof ApiError
          ? error.message
          : 'We could not confirm that all devices were signed out. Try again.',
        'error',
      );
    } finally {
      setConfirmation(null);
      setSignOutAllPending(false);
    }
  }

  function handleConfirmSignOut() {
    if (confirmation === 'device') void handleSignOut();
    if (confirmation === 'all') void handleSignOutAll();
  }

  function handleSelectTab(tab: HomeTab) {
    if (tab === activeTab) return;
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    setActiveTab(tab);
  }

  function handleStartRecording() {
    setActiveTab('explore');
    setRecordingNotice(true);
  }

  const userName = session.status === 'authenticated' ? session.user.name : 'Track user';
  const firstName = userName.trim().split(/\s+/)[0] || 'there';

  return (
    <SafeAreaView className="flex-1 bg-canvas dark:bg-canvas-dark">
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <View className="flex-1">
        <ScrollView
          ref={scrollRef}
          className="flex-1"
          contentContainerClassName="px-5 pb-28 pt-5"
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            style={{
              opacity: tabOpacity,
              transform: [
                { translateY: tabOpacity.interpolate({ inputRange: [0, 1], outputRange: [5, 0] }) },
              ],
            }}
          >
            {activeTab === 'explore' && (
              <ExploreContent
                firstName={firstName}
                userName={userName}
                onOpenProfile={() => handleSelectTab('profile')}
                onShowRecordings={() => handleSelectTab('recordings')}
                recordingNotice={recordingNotice}
                onDismissRecordingNotice={() => setRecordingNotice(false)}
              />
            )}
            {activeTab === 'recordings' && (
              <CollectionContent
                title="Recordings"
                subtitle="Your recorded walks, together in one place."
                emptyTitle="Your walks will show up here"
                emptyDescription="GPS trail recording is not connected in the mobile app yet."
              />
            )}
            {activeTab === 'saved' && (
              <CollectionContent
                title="Saved trails"
                subtitle="Keep the paths you want to return to."
                emptyTitle="Your saved paths will live here"
                emptyDescription="Trail discovery and saving are not connected in the mobile app yet."
              />
            )}
            {activeTab === 'profile' && (
              <ProfileContent
                name={userName}
                signOutPending={signOutPending}
                signOutAllPending={signOutAllPending}
                onChangePassword={() => router.push('/change-password')}
                onSignOut={() => setConfirmation('device')}
                onSignOutAll={() => setConfirmation('all')}
              />
            )}
          </Animated.View>
        </ScrollView>
        <TrailBottomNavigation
          activeTab={activeTab}
          onSelect={handleSelectTab}
          onStartRecording={handleStartRecording}
        />
      </View>
      <ConfirmActionModal
        visible={confirmation !== null}
        title={confirmation === 'all' ? 'Sign out all devices?' : 'Sign out of Track?'}
        message={
          confirmation === 'all'
            ? 'This ends every active Track session, including this device.'
            : 'You can sign back in any time with your mobile number and password.'
        }
        confirmLabel={confirmation === 'all' ? 'Sign out all' : 'Sign out'}
        loadingLabel={confirmation === 'all' ? 'Signing out everywhere…' : 'Signing out…'}
        loading={signOutPending || signOutAllPending}
        onCancel={() => setConfirmation(null)}
        onConfirm={handleConfirmSignOut}
      />
    </SafeAreaView>
  );
}

function ExploreContent({
  firstName,
  userName,
  onOpenProfile,
  onShowRecordings,
  recordingNotice,
  onDismissRecordingNotice,
}: {
  firstName: string;
  userName: string;
  onOpenProfile: () => void;
  onShowRecordings: () => void;
  recordingNotice: boolean;
  onDismissRecordingNotice: () => void;
}) {
  const [query, setQuery] = useState('');

  return (
    <>
      <View className="flex-row items-center justify-between">
        <View className="flex-1 pr-4">
          <Text className="text-sm font-medium text-muted dark:text-muted-dark">
            Welcome back, {firstName}
          </Text>
          <Text
            accessibilityRole="header"
            className="mt-1 text-3xl font-bold tracking-tight text-ink dark:text-ink-dark"
          >
            Explore
          </Text>
          <Text className="mt-2 text-base leading-6 text-muted dark:text-muted-dark">
            Find a path worth following.
          </Text>
        </View>
        <Pressable
          accessibilityLabel="Open profile"
          accessibilityRole="button"
          className="h-11 w-11 items-center justify-center rounded-full bg-surface-alt active:opacity-70 dark:bg-surface-alt-dark"
          onPress={onOpenProfile}
        >
          <Text className="text-sm font-bold text-primary dark:text-primary-dark">
            {getInitials(userName)}
          </Text>
        </Pressable>
      </View>

      {recordingNotice && (
        <View
          accessibilityLiveRegion="polite"
          className="mt-5 flex-row items-start justify-between gap-3 rounded-2xl bg-surface-alt px-4 py-3 dark:bg-surface-alt-dark"
        >
          <Text className="flex-1 text-sm leading-5 text-ink dark:text-ink-dark">
            GPS recording is not connected yet, so this walk cannot be saved from the app.
          </Text>
          <Pressable
            accessibilityLabel="Dismiss recording notice"
            accessibilityRole="button"
            className="min-h-8 justify-center px-1 active:opacity-70"
            onPress={onDismissRecordingNotice}
          >
            <Text className="text-sm font-semibold text-primary dark:text-primary-dark">Dismiss</Text>
          </Pressable>
        </View>
      )}

      <View className="mt-6 min-h-14 flex-row items-center rounded-2xl border border-border bg-surface px-4 dark:border-border-dark dark:bg-surface-dark">
        <SearchIcon />
        <TextInput
          accessibilityLabel="Search trails or places"
          autoCapitalize="words"
          autoCorrect={false}
          className="min-h-14 min-w-0 flex-1 pl-3 text-base text-ink dark:text-ink-dark"
          onChangeText={setQuery}
          placeholder="Search trails or places"
          placeholderTextColor="#6D877A"
          returnKeyType="search"
          value={query}
        />
      </View>

      <View className="relative mt-5 min-h-[340px] overflow-hidden rounded-[28px] bg-[#DAF1DE] dark:bg-[#22372E]">
        <MapContours />
        <View className="flex-1 items-center justify-center px-7 py-8">
          <TrackBrandMark size={56} />
          <Text
            accessibilityRole="header"
            className="mt-5 text-center text-xl font-bold text-ink dark:text-ink-dark"
          >
            {query.trim() ? 'Trail search is getting ready' : 'Trail discovery is getting ready'}
          </Text>
          <Text className="mt-2 max-w-xs text-center text-sm leading-5 text-muted dark:text-muted-dark">
            Mapped paths will appear here when the trail catalogue is connected.
          </Text>
        </View>
      </View>

      <View className="mt-8 flex-row items-center justify-between">
        <Text className="text-xl font-bold text-ink dark:text-ink-dark">Your recordings</Text>
        <Pressable
          accessibilityLabel="View recordings"
          accessibilityRole="button"
          className="min-h-12 justify-center px-2 active:opacity-70"
          onPress={onShowRecordings}
        >
          <Text className="text-sm font-semibold text-primary dark:text-primary-dark">View all</Text>
        </Pressable>
      </View>
      <View className="mt-1 border-t border-border pt-3 dark:border-border-dark">
        <Text className="text-sm leading-5 text-muted dark:text-muted-dark">
          Your recorded walks will appear here when GPS recording is connected.
        </Text>
      </View>
    </>
  );
}

function CollectionContent({
  title,
  subtitle,
  emptyTitle,
  emptyDescription,
}: {
  title: string;
  subtitle: string;
  emptyTitle: string;
  emptyDescription: string;
}) {
  return (
    <View>
      <Text
        accessibilityRole="header"
        className="text-3xl font-bold tracking-tight text-ink dark:text-ink-dark"
      >
        {title}
      </Text>
      <Text className="mt-2 text-base leading-6 text-muted dark:text-muted-dark">{subtitle}</Text>
      <View className="mt-10">
        <TrailEmptyState title={emptyTitle} description={emptyDescription} />
      </View>
    </View>
  );
}

function ProfileContent({
  name,
  signOutPending,
  signOutAllPending,
  onChangePassword,
  onSignOut,
  onSignOutAll,
}: {
  name: string;
  signOutPending: boolean;
  signOutAllPending: boolean;
  onChangePassword: () => void;
  onSignOut: () => void;
  onSignOutAll: () => void;
}) {
  return (
    <View>
      <Text
        accessibilityRole="header"
        className="text-3xl font-bold tracking-tight text-ink dark:text-ink-dark"
      >
        Profile
      </Text>
      <Text className="mt-2 text-base leading-6 text-muted dark:text-muted-dark">
        Your Track account and security.
      </Text>

      <View className="mt-8 flex-row items-center gap-4 border-b border-border pb-6 dark:border-border-dark">
        <View className="h-14 w-14 items-center justify-center rounded-full bg-surface-alt dark:bg-surface-alt-dark">
          <Text className="text-lg font-bold text-primary dark:text-primary-dark">
            {getInitials(name)}
          </Text>
        </View>
        <View className="flex-1">
          <Text className="text-lg font-semibold text-ink dark:text-ink-dark">{name}</Text>
          <Text className="mt-1 text-sm text-muted dark:text-muted-dark">Track customer account</Text>
        </View>
      </View>

      <ProfileAction label="Change password" onPress={onChangePassword} />
      <ProfileAction
        label={signOutPending ? 'Signing out…' : 'Sign out'}
        disabled={signOutPending}
        onPress={onSignOut}
      />
      <ProfileAction
        label={signOutAllPending ? 'Signing out everywhere…' : 'Sign out all devices'}
        destructive
        disabled={signOutAllPending}
        onPress={onSignOutAll}
      />
    </View>
  );
}

function ProfileAction({
  label,
  onPress,
  destructive = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  destructive?: boolean;
  disabled?: boolean;
}) {
  const textClass = destructive
    ? 'text-error dark:text-error-dark'
    : 'text-primary dark:text-primary-dark';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      className="min-h-14 flex-row items-center justify-between border-b border-border py-3 active:opacity-70 disabled:opacity-50 dark:border-border-dark"
      disabled={disabled}
      onPress={onPress}
    >
      <Text className={`text-base font-semibold ${textClass}`}>{label}</Text>
      <View className="h-2 w-2 rotate-45 border-r border-t border-muted dark:border-muted-dark" />
    </Pressable>
  );
}

function SearchIcon() {
  return (
    <View className="h-5 w-5">
      <View className="h-4 w-4 rounded-full border-2 border-primary dark:border-primary-dark" />
      <View className="absolute bottom-0 right-0 h-[2px] w-[8px] rotate-45 rounded-full bg-primary dark:bg-primary-dark" />
    </View>
  );
}

function MapContours() {
  const contourColor =
    useColorScheme() === 'dark' ? 'rgba(190, 220, 199, 0.14)' : 'rgba(35, 83, 71, 0.14)';

  return (
    <View pointerEvents="none" className="absolute inset-0">
      <View
        style={{
          position: 'absolute',
          top: -105,
          right: -112,
          width: 300,
          height: 300,
          borderWidth: 1,
          borderColor: contourColor,
          borderRadius: 150,
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: -72,
          right: -78,
          width: 235,
          height: 235,
          borderWidth: 1,
          borderColor: contourColor,
          borderRadius: 118,
        }}
      />
      <View
        style={{
          position: 'absolute',
          bottom: -156,
          left: -100,
          width: 320,
          height: 320,
          borderWidth: 1,
          borderColor: contourColor,
          borderRadius: 160,
        }}
      />
    </View>
  );
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
