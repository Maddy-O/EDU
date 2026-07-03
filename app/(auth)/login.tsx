import React, { useEffect } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Strings } from '@/constants/strings';
import { useLogin, useGoogleLogin } from '@/hooks/useAuth';
import { Colors } from '@/constants/colors';
import { AuthData } from '@/types';

WebBrowser.maybeCompleteAuthSession();

const authStyles = StyleSheet.create({
  brandCircle: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: `${Colors.primary}18`,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

// ─── Google button — only mounted when client IDs are configured ──────────────

interface GoogleButtonProps {
  onSuccess: (data: AuthData) => void;
}

function GoogleSignInButton({ onSuccess }: GoogleButtonProps) {
  const { mutate: googleLogin, isPending } = useGoogleLogin();

  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const idToken = response.authentication?.idToken;
      if (idToken) googleLogin(idToken, { onSuccess });
    }
  }, [response]);

  return (
    <>
      <Pressable
        onPress={() => promptAsync()}
        disabled={!request || isPending}
        accessibilityLabel={Strings.auth.continueWithGoogle}
        className="flex-row items-center justify-center bg-card border border-border rounded-2xl py-3 mb-4 gap-2"
      >
        <Ionicons name="logo-google" size={20} color={Colors.text} />
        <Text className="text-base font-semibold text-text">
          {Strings.auth.continueWithGoogle}
        </Text>
      </Pressable>

      <View className="flex-row items-center mb-4 gap-3">
        <View className="flex-1 h-px bg-border" />
        <Text className="text-sm text-muted">{Strings.auth.orDivider}</Text>
        <View className="flex-1 h-px bg-border" />
      </View>
    </>
  );
}

// ─── Login screen ─────────────────────────────────────────────────────────────

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});
type FormData = z.infer<typeof schema>;

const googleConfigured =
  !!process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ||
  !!process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;

export default function LoginScreen() {
  const { mutate: login, isPending, error } = useLogin();
  const emailRef = React.useRef('');

  const handleGoogleSuccess = (data: AuthData) =>
    router.replace(
      data.profile_complete === false ? '/(auth)/complete-profile' : '/(tabs)/',
    );

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const isNotVerified = error?.message?.toLowerCase().includes('not verified');

  const onSubmit = (data: FormData) => {
    emailRef.current = data.email;
    login(data, { onSuccess: () => router.replace('/(tabs)/') });
  };

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 px-4 justify-center">
            <View className="items-center mb-8">
              <View style={authStyles.brandCircle}>
                <Ionicons name="school-outline" size={28} color={Colors.primary} />
              </View>
              <Text className="text-2xl font-semibold text-text mt-4">{Strings.auth.signIn}</Text>
              <Text className="text-sm text-muted mt-1">Continue your prep journey</Text>
            </View>

            {/* Google button only renders when client IDs are set */}
            {googleConfigured && (
              <GoogleSignInButton onSuccess={handleGoogleSuccess} />
            )}

            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label={Strings.auth.email}
                  placeholder={Strings.auth.emailPlaceholder}
                  leftIconName="mail-outline"
                  keyboardType="email-address"
                  autoComplete="email"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.email?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label={Strings.auth.password}
                  placeholder={Strings.auth.passwordPlaceholder}
                  leftIconName="lock-closed-outline"
                  secureToggle
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.password?.message}
                />
              )}
            />

            <Link href="/(auth)/forgot-password" asChild>
              <Text className="text-primary text-sm text-right mb-6">
                {Strings.auth.forgotPassword}
              </Text>
            </Link>

            {error ? (
              <View className="mb-4 items-center">
                <Text className="text-error text-sm text-center">{error.message}</Text>
                {isNotVerified && (
                  <Text
                    className="text-primary text-sm font-semibold mt-2"
                    onPress={() => router.push({ pathname: '/(auth)/verify-email', params: { email: emailRef.current } })}
                    accessibilityLabel="Verify your email"
                  >
                    Verify your email →
                  </Text>
                )}
              </View>
            ) : null}

            <Button
              label={Strings.auth.signIn}
              onPress={handleSubmit(onSubmit)}
              loading={isPending}
              fullWidth
            />

            <View className="flex-row justify-center mt-6">
              <Text className="text-muted text-sm">{Strings.auth.noAccount} </Text>
              <Link href="/(auth)/register" asChild>
                <Text className="text-primary text-sm font-semibold">
                  {Strings.auth.signUp}
                </Text>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
