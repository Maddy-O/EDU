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
import { LinearGradient } from 'expo-linear-gradient';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Strings } from '@/constants/strings';
import { useLogin, useGoogleLogin } from '@/hooks/useAuth';
import { Colors } from '@/constants/colors';
import { AuthData } from '@/types';

WebBrowser.maybeCompleteAuthSession();

// ─── Google button ────────────────────────────────────────────────────────────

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
        style={({ pressed }) => [s.googleBtn, pressed && { opacity: 0.75 }]}
      >
        <Ionicons name="logo-google" size={18} color={Colors.text} />
        <Text style={s.googleBtnText}>{Strings.auth.continueWithGoogle}</Text>
      </Pressable>

      <View style={s.dividerRow}>
        <View style={s.dividerLine} />
        <Text style={s.dividerText}>{Strings.auth.orDivider}</Text>
        <View style={s.dividerLine} />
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
    router.replace(data.profile_complete === false ? '/(auth)/complete-profile' : '/(tabs)/');

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const isNotVerified = error?.message?.toLowerCase().includes('not verified');

  const onSubmit = (data: FormData) => {
    emailRef.current = data.email;
    login(data, { onSuccess: () => router.replace('/(tabs)/') });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={s.container}>

            {/* ── Brand ───────────────────────────────────────────────────── */}
            <View style={s.brandWrap}>
              <LinearGradient
                colors={['#6366f1', '#8b5cf6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={s.logoMark}
              >
                <Text style={s.logoText}>R</Text>
              </LinearGradient>
              <Text style={s.brandName}>Rankbyte</Text>
              <Text style={s.brandTagline}>{Strings.app.tagline}</Text>
            </View>

            {/* ── Form card ───────────────────────────────────────────────── */}
            <View style={s.formCard}>
              <Text style={s.formTitle}>{Strings.auth.signIn}</Text>

              {googleConfigured && <GoogleSignInButton onSuccess={handleGoogleSuccess} />}

              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label={Strings.auth.email}
                    placeholder={Strings.auth.emailPlaceholder}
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
                    secureToggle
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.password?.message}
                  />
                )}
              />

              <Link href="/(auth)/forgot-password" asChild>
                <Text style={s.forgotLink}>{Strings.auth.forgotPassword}</Text>
              </Link>

              {error ? (
                <View style={s.errorWrap}>
                  <Text style={s.errorText}>{error.message}</Text>
                  {isNotVerified && (
                    <Text
                      style={s.verifyLink}
                      onPress={() =>
                        router.push({ pathname: '/(auth)/verify-email', params: { email: emailRef.current } })
                      }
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

              <View style={s.switchRow}>
                <Text style={s.switchText}>{Strings.auth.noAccount} </Text>
                <Link href="/(auth)/register" asChild>
                  <Text style={s.switchLink}>{Strings.auth.signUp}</Text>
                </Link>
              </View>
            </View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
    paddingVertical: 48,
  },
  brandWrap: {
    alignItems: 'center',
    marginBottom: 36,
  },
  logoMark: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    ...Platform.select({
      web: { boxShadow: '0px 8px 16px rgba(99,102,241,0.4)' } as object,
      default: {
        shadowColor: '#6366f1',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 8,
      },
    }),
  },
  logoText: {
    fontSize: 30,
    color: '#fff',
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -1,
  },
  brandName: {
    fontSize: 22,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  brandTagline: {
    fontSize: 13,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  formCard: {
    backgroundColor: Colors.card,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  formTitle: {
    fontSize: 20,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.4,
    marginBottom: 20,
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingVertical: 13,
    marginBottom: 16,
    gap: 10,
  },
  googleBtnText: {
    fontSize: 14,
    color: Colors.text,
    fontFamily: 'Inter_500Medium',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  dividerText: {
    fontSize: 11,
    color: Colors.muted,
    fontFamily: 'Inter_500Medium',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  forgotLink: {
    fontSize: 13,
    color: Colors.primary,
    fontFamily: 'Inter_500Medium',
    textAlign: 'right',
    marginBottom: 20,
    marginTop: -4,
  },
  errorWrap: {
    marginBottom: 14,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 12,
    color: Colors.error,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  verifyLink: {
    fontSize: 13,
    color: Colors.primary,
    fontFamily: 'Inter_600SemiBold',
    marginTop: 6,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  switchText: {
    fontSize: 13,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
  },
  switchLink: {
    fontSize: 13,
    color: Colors.primary,
    fontFamily: 'Inter_600SemiBold',
  },
});
