import { Redirect } from 'expo-router';
import { LoginScreen } from '@/features/auth/components/LoginScreen';
import { useAuth } from '@/lib/auth/AuthProvider';

export default function LoginRoute() {
  const { session } = useAuth();
  if (session.status === 'authenticated') return <Redirect href="/home" />;
  return <LoginScreen />;
}
