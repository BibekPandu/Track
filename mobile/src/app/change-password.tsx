import { Redirect } from 'expo-router';
import { ChangePasswordScreen } from '@/features/auth/components/ChangePasswordScreen';
import { SessionStatusScreen } from '@/features/auth/components/SessionStatusScreen';
import { useAuth } from '@/lib/auth/AuthProvider';

export default function ChangePasswordRoute() {
  const { session } = useAuth();

  if (session.status === 'restoring') {
    return <SessionStatusScreen loading message="Checking your saved session securely." />;
  }
  if (session.status !== 'authenticated') return <Redirect href="/login" />;
  return <ChangePasswordScreen />;
}
