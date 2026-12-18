"use client";

import { useCallback, useRef, useState } from "react";
import type { z } from "zod";

/** Lightweight controlled form state over a Zod schema for Astryx inputs. */
export function useZodForm<T extends Record<string, string>>(
  schema: z.ZodType<T>,
  initialValues: T,
) {
  const initialRef = useRef(initialValues);
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});

  const setField = useCallback(<K extends keyof T>(field: K, value: T[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  }, []);

  const validate = useCallback((): T | null => {
    const result = schema.safeParse(values);
    if (result.success) {
      setErrors({});
      return result.data;
    }
    const next: Partial<Record<keyof T, string>> = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !(field in next)) {
        next[field as keyof T] = issue.message;
      }
    }
    setErrors(next);
    return null;
  }, [schema, values]);

  const applyServerErrors = useCallback((serverErrors: Record<string, string>) => {
    setErrors(serverErrors as Partial<Record<keyof T, string>>);
  }, []);

  const reset = useCallback((nextValues?: T) => {
    setValues(nextValues ?? initialRef.current);
    setErrors({});
  }, []);

  return {
    values,
    errors,
    setField,
    setErrors: applyServerErrors,
    validate,
    reset,
  };
}
