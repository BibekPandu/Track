import { Redirect, router } from 'expo-router';
import { SessionStatusScreen } from '@/features/auth/components/SessionStatusScreen';
import { useAuth } from '@/lib/auth/AuthProvider';

export default function IndexScreen() {
  const { session, retryRestore } = useAuth();

  if (session.status === 'restoring') {
    return <SessionStatusScreen loading message="Checking your saved session securely." />;
  }
  if (session.status === 'restore-error') {
    return (
      <SessionStatusScreen
        message={session.message}
        onRetry={retryRestore}
        onSignIn={() => router.replace('/login')}
      />
    );
  }
  return <Redirect href={session.status === 'authenticated' ? '/home' : '/login'} />;
}
