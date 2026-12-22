import { Redirect } from 'expo-router';
import { ForgotPasswordScreen } from '@/features/auth/components/ForgotPasswordScreen';
import { SessionStatusScreen } from '@/features/auth/components/SessionStatusScreen';
import { useAuth } from '@/lib/auth/AuthProvider';

export default function ForgotPasswordRoute() {
  const { session } = useAuth();

  if (session.status === 'authenticated') return <Redirect href="/home" />;
  if (session.status === 'restoring') {
    return <SessionStatusScreen loading message="Checking your saved session securely." />;
  }
  return <ForgotPasswordScreen />;
}
