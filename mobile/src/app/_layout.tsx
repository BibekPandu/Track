import '../../global.css';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { AuthProvider } from '@/lib/auth/AuthProvider';
import { ToastViewport } from '@/components/feedback/ToastViewport';

export default function RootLayout() {
  return (
    <AuthProvider>
      <View className="flex-1">
        <Stack
          screenOptions={{
            headerShown: false,
            animation: 'fade',
            animationDuration: 180,
          }}
        />
        <ToastViewport />
      </View>
    </AuthProvider>
  );
}
