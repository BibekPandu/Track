import { useState } from 'react';
import { ApiError } from '@/lib/api/api-error';
import { useAuth } from '@/lib/auth/AuthProvider';
import { showToast } from '@/lib/notifications/toast';

export function useLogin() {
  const { signIn } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(phone: string, password: string): Promise<void> {
    setIsSubmitting(true);

    try {
      await signIn(phone, password);
    } catch (caught) {
      showToast(
        caught instanceof ApiError
          ? caught.message
          : 'We could not save your secure session. Please try again.',
        'error',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    isSubmitting,
    submit,
  };
}
