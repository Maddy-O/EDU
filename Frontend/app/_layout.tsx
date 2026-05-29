import '../global.css';
import React, { useEffect, Component, ReactNode } from 'react';
import { Platform, View, Text, ActivityIndicator, StyleSheet, TextStyle, Pressable } from 'react-native';
import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter';
import { vars } from 'nativewind';
import { useTheme } from '../hooks/useTheme';
import { Colors, LightColors, DarkColors } from '../constants/colors';

const themeVars = {
  light: vars({
    '--color-primary': LightColors.primary,
    '--color-primary-container': LightColors.primaryContainer,
    '--color-secondary': LightColors.secondary,
    '--color-success': LightColors.success,
    '--color-warning': LightColors.warning,
    '--color-error': LightColors.error,
    '--color-error-container': LightColors.errorContainer,
    '--color-bg': LightColors.bg,
    '--color-card': LightColors.card,
    '--color-text': LightColors.text,
    '--color-muted': LightColors.muted,
    '--color-border': LightColors.border,
    '--color-surface-container-lowest': LightColors.surfaceContainerLowest,
    '--color-surface-container-low': LightColors.surfaceContainerLow,
    '--color-surface-container-high': LightColors.surfaceContainerHigh,
    '--color-surface-container-highest': LightColors.surfaceContainerHighest,
    '--color-surface-bright': LightColors.surfaceBright,
    '--color-outline-variant': LightColors.outlineVariant,
  }),
  dark: vars({
    '--color-primary': DarkColors.primary,
    '--color-primary-container': DarkColors.primaryContainer,
    '--color-secondary': DarkColors.secondary,
    '--color-success': DarkColors.success,
    '--color-warning': DarkColors.warning,
    '--color-error': DarkColors.error,
    '--color-error-container': DarkColors.errorContainer,
    '--color-bg': DarkColors.bg,
    '--color-card': DarkColors.card,
    '--color-text': DarkColors.text,
    '--color-muted': DarkColors.muted,
    '--color-border': DarkColors.border,
    '--color-surface-container-lowest': DarkColors.surfaceContainerLowest,
    '--color-surface-container-low': DarkColors.surfaceContainerLow,
    '--color-surface-container-high': DarkColors.surfaceContainerHigh,
    '--color-surface-container-highest': DarkColors.surfaceContainerHighest,
    '--color-surface-bright': DarkColors.surfaceBright,
    '--color-outline-variant': DarkColors.outlineVariant,
  }),
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      // Default stale time: 2 minutes for server data.
      // Content queries (chapters/topics/questions) override this with Infinity
      // since they come from the local DB and never change mid-session.
      staleTime: 2 * 60 * 1000,
    },
  },
});

const INTER_BY_WEIGHT: Record<string, string> = {
  '400': 'Inter_400Regular',
  '500': 'Inter_500Medium',
  '600': 'Inter_600SemiBold',
  '700': 'Inter_600SemiBold',
  '800': 'Inter_600SemiBold',
  normal: 'Inter_400Regular',
  bold: 'Inter_600SemiBold',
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
    const family = INTER_BY_WEIGHT[weightKey] ?? 'Inter_400Regular';
    return React.cloneElement(element, {
      style: [{ fontFamily: family }, existing],
    });
  };
}

// ─── Error Boundary ──────────────────────────────────────────────────────────

interface ErrorBoundaryState { error: Error | null }

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: Colors.bg }}>
          <Text style={{ fontSize: 18, fontWeight: '600', color: Colors.text, marginBottom: 8 }}>
            Something went wrong
          </Text>
          <Text style={{ fontSize: 13, color: Colors.muted, textAlign: 'center', marginBottom: 24 }}>
            {this.state.error.message}
          </Text>
          <Pressable
            onPress={() => this.setState({ error: null })}
            style={{ backgroundColor: Colors.primaryContainer, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 }}
            accessibilityLabel="Retry"
          >
            <Text style={{ color: '#fff', fontWeight: '600' }}>Retry</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

// ─── App Shell ───────────────────────────────────────────────────────────────

function AppShell() {
  const { resolvedTheme } = useTheme();
  return (
    <View className="flex-1 bg-bg" style={themeVars[resolvedTheme]}>
      <StatusBar style="light" />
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

// ─── Root Layout ─────────────────────────────────────────────────────────────

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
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
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <SafeAreaProvider>
          {Platform.OS === 'web' ? (
            <AppShell />
          ) : (
            <SQLiteProvider
              databaseName="mcq.db"
              assetSource={{ assetId: require('../assets/db/mcq.db') }}
            >
              <AppShell />
            </SQLiteProvider>
          )}
        </SafeAreaProvider>
      </QueryClientProvider>
    </AppErrorBoundary>
  );
}
