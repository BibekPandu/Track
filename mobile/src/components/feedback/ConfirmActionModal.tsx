import { ActivityIndicator, Modal, Pressable, Text, View, useColorScheme } from 'react-native';
import { COLORS } from '@/constants/theme';

interface ConfirmActionModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  loadingLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
  loading?: boolean;
}

export function ConfirmActionModal({
  visible,
  title,
  message,
  confirmLabel,
  loadingLabel,
  onCancel,
  onConfirm,
  loading = false,
}: ConfirmActionModalProps) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = COLORS[scheme];

  return (
    <Modal
      animationType="fade"
      onRequestClose={onCancel}
      transparent
      visible={visible}
    >
      <View
        accessibilityViewIsModal
        className="flex-1 items-center justify-center px-6"
        style={{ backgroundColor: 'rgba(5, 20, 15, 0.58)' }}
      >
        <View
          className="w-full max-w-sm rounded-[24px] p-6"
          style={{
            backgroundColor: colors.surface,
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 12 },
            shadowOpacity: 0.22,
            shadowRadius: 28,
            elevation: 12,
          }}
        >
          <Text
            accessibilityRole="header"
            className="text-xl font-bold"
            style={{ color: colors.ink }}
          >
            {title}
          </Text>
          <Text className="mt-3 text-base leading-6" style={{ color: colors.muted }}>
            {message}
          </Text>
          <View className="mt-7 flex-row gap-3">
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: loading }}
              className="min-h-12 flex-1 items-center justify-center rounded-xl border px-3 active:opacity-70"
              disabled={loading}
              onPress={onCancel}
              style={{ borderColor: colors.border }}
            >
              <Text className="text-sm font-semibold" style={{ color: colors.ink }}>
                Cancel
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ busy: loading, disabled: loading }}
              className="min-h-12 flex-1 flex-row items-center justify-center rounded-xl px-3 active:opacity-80"
              disabled={loading}
              onPress={onConfirm}
              style={{ backgroundColor: colors.primary }}
            >
              {loading ? (
                <ActivityIndicator color={colors.onPrimary} />
              ) : (
                <Text className="text-sm font-bold" style={{ color: colors.onPrimary }}>
                  {confirmLabel}
                </Text>
              )}
            </Pressable>
          </View>
          {loading && (
            <Text className="mt-3 text-center text-sm" style={{ color: colors.muted }}>
              {loadingLabel}
            </Text>
          )}
        </View>
      </View>
    </Modal>
  );
}
