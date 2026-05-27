import '../global.css';
import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, TextStyle } from 'react-native';
import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
} from '@expo-google-fonts/poppins';
import { useTheme } from '../hooks/useTheme';
import { Colors } from '../constants/colors';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 60_000 } },
});

const POPPINS_BY_WEIGHT: Record<string, string> = {
  '400': 'Poppins_400Regular',
  '500': 'Poppins_500Medium',
  '600': 'Poppins_600SemiBold',
  '700': 'Poppins_700Bold',
  '800': 'Poppins_800ExtraBold',
  normal: 'Poppins_400Regular',
  bold: 'Poppins_700Bold',
};

let textPatched = false;
function patchTextDefaults() {
  if (textPatched) return;
  textPatched = true;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const TextAny = Text as any;
  const originalRender = TextAny.render;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  TextAny.render = function patchedRender(...args: any[]) {
    const element = originalRender.apply(this, args);
    const existing = element?.props?.style;
    const flat = StyleSheet.flatten(existing) as TextStyle | undefined;
    if (flat?.fontFamily) return element;
    const weightKey = String(flat?.fontWeight ?? '400');
    const family = POPPINS_BY_WEIGHT[weightKey] ?? 'Poppins_400Regular';
    return React.cloneElement(element, {
      style: [{ fontFamily: family }, existing],
    });
  };
}

function AppShell() {
  const { resolvedTheme } = useTheme();
  return (
    <View className="flex-1">
      {/* Light lavender theme → dark status bar text by default;
         flip when the user opts into the dark variant. */}
      <StatusBar style={resolvedTheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="edit-profile" />
        <Stack.Screen name="practice/chapters" />
        <Stack.Screen name="practice/topics" />
        <Stack.Screen name="practice/[topicId]" options={{ gestureEnabled: false }} />
        <Stack.Screen name="practice/results" options={{ gestureEnabled: false }} />
      </Stack>
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
    Poppins_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded) patchTextDefaults();
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.bg }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <AppShell />
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
