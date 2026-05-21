import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuthStore } from '@/stores/authStore';
import { useBootstrap } from '@/hooks/useAuth';

export default function Index() {
  const { user, accessToken, profileComplete, isHydrated } = useAuthStore();
  const bootstrapReady = useBootstrap();

  // show spinner until Zustand has rehydrated AND token validation is done
  if (!isHydrated || !bootstrapReady) {
    return (
      <View className="flex-1 items-center justify-center bg-bg">
        <ActivityIndicator size="large" color="#6C63FF" />
      </View>
    );
  }

  if (!user || !accessToken) {
    return <Redirect href="/(auth)/login" />;
  }

  if (!profileComplete) {
    return <Redirect href="/(auth)/complete-profile" />;
  }

  return <Redirect href="/(tabs)/" />;
}
