import { ActivityIndicator, Pressable, Text, useColorScheme } from 'react-native';
import { COLORS } from '@/constants/theme';

interface AuthPrimaryButtonProps {
  label: string;
  loadingLabel?: string;
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
}

export function AuthPrimaryButton({
  label,
  loadingLabel = label,
  loading = false,
  disabled = false,
  onPress,
}: AuthPrimaryButtonProps) {
  const isDark = useColorScheme() === 'dark';
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={loading ? loadingLabel : label}
      accessibilityState={{ busy: loading, disabled: isDisabled }}
      className="min-h-14 items-center justify-center rounded-2xl bg-primary px-6 active:opacity-80 disabled:opacity-60"
      disabled={isDisabled}
      onPress={onPress}
    >
      {loading ? (
        <ActivityIndicator color={COLORS[isDark ? 'dark' : 'light'].onPrimary} />
      ) : (
        <Text className="text-base font-bold text-on-primary">{label}</Text>
      )}
    </Pressable>
  );
}
