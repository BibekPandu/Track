import { Redirect } from 'expo-router';
import { RegisterScreen } from '@/features/auth/components/RegisterScreen';
import { SessionStatusScreen } from '@/features/auth/components/SessionStatusScreen';
import { useAuth } from '@/lib/auth/AuthProvider';

export default function RegisterRoute() {
  const { session } = useAuth();

  if (session.status === 'authenticated') return <Redirect href="/home" />;
  if (session.status === 'restoring') {
    return <SessionStatusScreen loading message="Checking your saved session securely." />;
  }
  return <RegisterScreen />;
}
