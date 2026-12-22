import { useState, type ReactNode, type Ref } from 'react';
import {
  Text,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';

interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string | null;
  leading?: ReactNode;
  trailing?: ReactNode;
  inputRef?: Ref<TextInputInstance>;
  containerClassName?: string;
  inputClassName?: string;
}

export function TextField({
  label,
  error,
  leading,
  trailing,
  inputRef,
  containerClassName,
  inputClassName,
  onFocus,
  onBlur,
  ...inputProps
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const borderClass = error
    ? 'border border-error dark:border-error-dark'
    : focused
      ? 'border-2 border-primary dark:border-primary-dark'
      : 'border border-border dark:border-border-dark';

  return (
    <View className={`w-full gap-2 ${containerClassName ?? ''}`}>
      <Text className="text-sm font-semibold text-ink dark:text-ink-dark">{label}</Text>
      <View
        className={`min-h-14 flex-row items-center rounded-2xl bg-surface px-4 dark:bg-surface-dark ${borderClass}`}
      >
        {leading && <View className="mr-3 shrink-0">{leading}</View>}
        <TextInput
          {...inputProps}
          className={`min-h-14 min-w-0 flex-1 py-2 text-base text-ink dark:text-ink-dark ${inputClassName ?? ''}`}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          ref={inputRef}
        />
        {trailing && <View className="ml-2 shrink-0">{trailing}</View>}
      </View>
      {error && (
        <Text accessibilityLiveRegion="polite" className="text-sm text-error dark:text-error-dark">
          {error}
        </Text>
      )}
    </View>
  );
}
