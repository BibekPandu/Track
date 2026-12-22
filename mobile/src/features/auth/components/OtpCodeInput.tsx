import { useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
} from 'react-native';
import { OTP_LENGTH, sanitizeOtpCode } from '../utils/otp';

interface OtpCodeInputProps {
  value: string;
  onChangeText: (value: string) => void;
  onSubmitEditing?: () => void;
  error?: string | null;
  editable?: boolean;
}

export function OtpCodeInput({
  value,
  onChangeText,
  onSubmitEditing,
  error,
  editable = true,
}: OtpCodeInputProps) {
  const inputRef = useRef<TextInputInstance>(null);
  const [focused, setFocused] = useState(false);

  return (
    <View className="w-full gap-3">
      <Text className="text-sm font-semibold text-ink dark:text-ink-dark">
        Verification code
      </Text>
      <View className="relative h-12 w-full">
        <View className="h-12 flex-row gap-2" pointerEvents="none">
          {Array.from({ length: OTP_LENGTH }, (_, index) => {
            const digit = value[index] ?? '';
            const active = focused && index === Math.min(value.length, OTP_LENGTH - 1);
            const filled = digit.length > 0;
            const cellClass = error
              ? 'border-error dark:border-error-dark'
              : active
                ? 'border-2 border-primary dark:border-primary-dark'
                : filled
                  ? 'border-primary bg-primary dark:border-primary-dark dark:bg-primary-dark'
                  : 'border-border bg-surface dark:border-border-dark dark:bg-surface-dark';
            const digitClass = filled
              ? 'text-on-primary dark:text-on-primary-dark'
              : 'text-ink dark:text-ink-dark';

            return (
              <View
                key={index}
                className={`aspect-square flex-1 items-center justify-center rounded-full border ${cellClass}`}
              >
                <Text className={`text-lg font-semibold ${digitClass}`}>{digit}</Text>
              </View>
            );
          })}
        </View>
        <TextInput
          accessibilityLabel="Six-digit verification code"
          accessibilityHint="Type or paste the six-digit code. Spaces and separators are ignored."
          autoCapitalize="none"
          autoComplete="one-time-code"
          autoCorrect={false}
          autoFocus
          caretHidden
          editable={editable}
          keyboardType="number-pad"
          onBlur={() => setFocused(false)}
          onChangeText={(text) => onChangeText(sanitizeOtpCode(text))}
          onFocus={() => setFocused(true)}
          onSubmitEditing={onSubmitEditing}
          ref={inputRef}
          returnKeyType="done"
          selectionColor="transparent"
          style={styles.input}
          textContentType="oneTimeCode"
          underlineColorAndroid="transparent"
          value={value}
        />
      </View>
      {error && (
        <Text accessibilityLiveRegion="polite" className="text-sm text-error dark:text-error-dark">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'transparent',
    color: 'transparent',
    opacity: 0.02,
    borderWidth: 0,
    includeFontPadding: false,
  },
});
