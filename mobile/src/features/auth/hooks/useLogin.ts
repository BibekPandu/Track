import { useState } from 'react';
import { ApiError } from '@/lib/api/api-error';
import { useAuth } from '@/lib/auth/AuthProvider';

export function useLogin() {
  const { signIn } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(phone: string, password: string): Promise<boolean> {
    setError(null);
    setIsSubmitting(true);

    try {
      await signIn(phone, password);
      return true;
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : 'We could not save your secure session. Please try again.',
      );
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    isSubmitting,
    error,
    submit,
    clearError: () => setError(null),
  };
}
