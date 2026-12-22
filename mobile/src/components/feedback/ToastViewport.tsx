import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Keyboard,
  Pressable,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/theme';
import { subscribeToToasts, type ToastNotification } from '@/lib/notifications/toast';

export function ToastViewport() {
  const [notification, setNotification] = useState<ToastNotification | null>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(8)).current;
  const activeAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = COLORS[scheme];

  useEffect(() => subscribeToToasts(setNotification), []);

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', (event) => {
      setKeyboardHeight(event.endCoordinates.height);
    });
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!notification) return;

    opacity.setValue(0);
    translateY.setValue(8);
    const enter = Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 160, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 160, useNativeDriver: true }),
    ]);
    activeAnimation.current = enter;
    enter.start();

    const dismissTimer = setTimeout(() => {
      const exit = Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 140, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: 8, duration: 140, useNativeDriver: true }),
      ]);
      activeAnimation.current = exit;
      exit.start(({ finished }) => {
        if (finished) {
          setNotification((current) => (current?.id === notification.id ? null : current));
        }
      });
    }, 4200);

    return () => {
      clearTimeout(dismissTimer);
      activeAnimation.current?.stop();
      activeAnimation.current = null;
    };
  }, [notification, opacity, translateY]);

  if (!notification) return null;

  const isError = notification.kind === 'error';
  const isSuccess = notification.kind === 'success';
  const label = isError ? 'Could not complete' : isSuccess ? 'Done' : 'Track';
  const surfaceColor = isError ? colors.errorSurface : colors.surface;
  const textColor = isError ? colors.error : colors.ink;
  const bottom =
    keyboardHeight > 0
      ? keyboardHeight + Math.max(insets.bottom, 8) + 10
      : Math.max(insets.bottom, 8) + 88;

  return (
    <View pointerEvents="box-none" className="absolute inset-0">
      <Animated.View
        accessibilityLiveRegion={isError ? 'assertive' : 'polite'}
        accessibilityRole="alert"
        className="absolute left-4 right-4 flex-row items-start rounded-2xl border px-4 py-4"
        style={{
          bottom,
          maxWidth: 520,
          alignSelf: 'center',
          opacity,
          transform: [{ translateY }],
          backgroundColor: surfaceColor,
          borderColor: isError ? colors.error : colors.border,
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 5 },
          shadowOpacity: 0.16,
          shadowRadius: 16,
          elevation: 8,
        }}
      >
        <View className="min-w-0 flex-1 pr-3">
          <Text
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: isSuccess ? colors.primary : textColor }}
          >
            {label}
          </Text>
          <Text className="mt-1 text-sm leading-5" style={{ color: textColor }}>
            {notification.message}
          </Text>
        </View>
        <Pressable
          accessibilityLabel="Dismiss notification"
          accessibilityRole="button"
          className="h-8 w-8 items-center justify-center rounded-full active:opacity-70"
          onPress={() => setNotification(null)}
        >
          <View className="h-[2px] w-4 rotate-45 rounded-full" style={{ backgroundColor: textColor }} />
          <View className="absolute h-[2px] w-4 -rotate-45 rounded-full" style={{ backgroundColor: textColor }} />
        </Pressable>
      </Animated.View>
    </View>
  );
}
