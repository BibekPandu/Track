"use client";

import { TextInput, type TextInputProps } from "@astryxdesign/core/TextInput";

export interface FormFieldProps extends Omit<TextInputProps, "status"> {
  error?: string;
}

export function FormField({ error, ...props }: FormFieldProps) {
  return <TextInput {...props} status={error ? { type: "error", message: error } : undefined} />;
}
