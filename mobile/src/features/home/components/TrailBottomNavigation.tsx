import { Pressable, View, useColorScheme } from 'react-native';

export type HomeTab = 'explore' | 'recordings' | 'saved' | 'profile';

interface TrailBottomNavigationProps {
  activeTab: HomeTab;
  onSelect: (tab: HomeTab) => void;
  onStartRecording: () => void;
}

type IconName = 'explore' | 'recordings' | 'saved' | 'profile';

function NavigationIcon({ name, color }: { name: IconName; color: string }) {
  if (name === 'explore') {
    return (
      <View
        style={{
          width: 22,
          height: 19,
          borderWidth: 1.7,
          borderColor: color,
          borderRadius: 4,
        }}
      >
        <View
          style={{
            position: 'absolute',
            left: 6,
            top: 0,
            bottom: 0,
            width: 1.4,
            backgroundColor: color,
            transform: [{ rotate: '9deg' }],
          }}
        />
        <View
          style={{
            position: 'absolute',
            right: 6,
            top: 0,
            bottom: 0,
            width: 1.4,
            backgroundColor: color,
            transform: [{ rotate: '-9deg' }],
          }}
        />
      </View>
    );
  }

  if (name === 'recordings') {
    return (
      <View className="h-5 w-6 flex-row items-center justify-center gap-[2px]">
        {[8, 14, 19, 12, 7].map((height, index) => (
          <View
            key={index}
            style={{
              width: 2,
              height,
              borderRadius: 2,
              backgroundColor: color,
            }}
          />
        ))}
      </View>
    );
  }

  if (name === 'saved') {
    return (
      <View
        style={{
          width: 17,
          height: 20,
          borderTopLeftRadius: 3,
          borderTopRightRadius: 3,
          borderTopWidth: 1.7,
          borderLeftWidth: 1.7,
          borderRightWidth: 1.7,
          borderColor: color,
        }}
      >
        <View
          style={{
            position: 'absolute',
            bottom: -1,
            left: 1,
            width: 9,
            height: 1.7,
            borderRadius: 2,
            backgroundColor: color,
            transform: [{ rotate: '35deg' }],
          }}
        />
        <View
          style={{
            position: 'absolute',
            bottom: -1,
            right: 1,
            width: 9,
            height: 1.7,
            borderRadius: 2,
            backgroundColor: color,
            transform: [{ rotate: '-35deg' }],
          }}
        />
      </View>
    );
  }

  return (
    <View className="h-6 w-6 items-center justify-center">
      <View
        style={{
          width: 8,
          height: 8,
          borderWidth: 1.7,
          borderColor: color,
          borderRadius: 8,
        }}
      />
      <View
        style={{
          position: 'absolute',
          bottom: 1,
          width: 19,
          height: 9,
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
          borderWidth: 1.7,
          borderBottomWidth: 0,
          borderColor: color,
        }}
      />
    </View>
  );
}

export function TrailBottomNavigation({
  activeTab,
  onSelect,
  onStartRecording,
}: TrailBottomNavigationProps) {
  const dark = useColorScheme() === 'dark';
  const destinations: { tab: HomeTab; label: string; icon: IconName }[] = [
    { tab: 'explore', label: 'Explore', icon: 'explore' },
    { tab: 'recordings', label: 'Recordings', icon: 'recordings' },
    { tab: 'saved', label: 'Saved trails', icon: 'saved' },
    { tab: 'profile', label: 'Profile', icon: 'profile' },
  ];

  return (
    <View
      accessibilityRole="tablist"
      className="absolute bottom-3 left-4 right-4 h-[72px] flex-row items-center justify-between rounded-[24px] border border-border bg-surface px-2 shadow-lg dark:border-border-dark dark:bg-surface-dark"
    >
      {destinations.slice(0, 2).map((destination) => (
        <NavigationTab
          key={destination.tab}
          active={activeTab === destination.tab}
          dark={dark}
          destination={destination}
          onPress={() => onSelect(destination.tab)}
        />
      ))}
      <Pressable
        accessibilityLabel="Start recording"
        accessibilityRole="button"
        className="-mt-7 h-[58px] w-[58px] items-center justify-center rounded-full border-[4px] border-canvas bg-primary shadow-lg active:opacity-80 dark:border-canvas-dark dark:bg-primary-dark"
        onPress={onStartRecording}
      >
        <View className="h-[22px] w-[2px] rounded-full bg-on-primary dark:bg-on-primary-dark" />
        <View className="absolute h-[2px] w-[22px] rounded-full bg-on-primary dark:bg-on-primary-dark" />
      </Pressable>
      {destinations.slice(2).map((destination) => (
        <NavigationTab
          key={destination.tab}
          active={activeTab === destination.tab}
          dark={dark}
          destination={destination}
          onPress={() => onSelect(destination.tab)}
        />
      ))}
    </View>
  );
}

function NavigationTab({
  active,
  dark,
  destination,
  onPress,
}: {
  active: boolean;
  dark: boolean;
  destination: { tab: HomeTab; label: string; icon: IconName };
  onPress: () => void;
}) {
  const color = active ? (dark ? '#DAF1DE' : '#235347') : dark ? '#9CB7A8' : '#6D877A';

  return (
    <Pressable
      accessibilityLabel={destination.label}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      className="h-12 min-w-12 flex-1 items-center justify-center rounded-2xl active:opacity-70"
      onPress={onPress}
    >
      <NavigationIcon name={destination.icon} color={color} />
      {active && <View className="mt-1 h-1 w-1 rounded-full bg-primary dark:bg-primary-dark" />}
    </Pressable>
  );
}
