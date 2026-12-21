import '../../global.css';
import { Stack } from 'expo-router';
import { AuthProvider } from '@/lib/auth/AuthProvider';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </AuthProvider>
  );
}
