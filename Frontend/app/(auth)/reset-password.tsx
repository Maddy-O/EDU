import React, { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Strings } from '@/constants/strings';
import { Colors } from '@/constants/colors';
import { useMutation } from '@tanstack/react-query';
import * as AuthService from '@/services/auth';

const schema = z
  .object({
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type FormData = z.infer<typeof schema>;

export default function ResetPasswordScreen() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const [done, setDone] = useState(false);

  const { mutate: resetPassword, isPending, error } = useMutation({
    mutationFn: ({ password }: { password: string }) => {
      if (!token) throw new Error(Strings.auth.invalidResetLink);
      return AuthService.resetPassword(token, password);
    },
    onSuccess: () => setDone(true),
  });

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  if (!token) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
        <View style={s.center}>
          <View style={s.errorIcon}>
            <Ionicons name="alert-circle-outline" size={36} color={Colors.error} />
          </View>
          <Text style={s.stateTitle}>Invalid Link</Text>
          <Text style={s.stateDesc}>{Strings.auth.invalidResetLink}</Text>
          <View style={{ width: '100%' }}>
            <Button label={Strings.auth.forgotPassword} onPress={() => router.replace('/(auth)/forgot-password')} fullWidth />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (done) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
        <View style={s.center}>
          <LinearGradient colors={['rgba(16,185,129,0.2)', 'rgba(16,185,129,0.08)']} style={s.successIcon}>
            <Ionicons name="checkmark-circle-outline" size={36} color={Colors.success} />
          </LinearGradient>
          <Text style={s.stateTitle}>{Strings.auth.passwordReset}</Text>
          <Text style={s.stateDesc}>{Strings.auth.passwordResetDesc}</Text>
          <View style={{ width: '100%' }}>
            <Button label={Strings.auth.signIn} onPress={() => router.replace('/(auth)/login')} fullWidth />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={s.container}>
          <Pressable
            onPress={() => router.replace('/(auth)/login')}
            accessibilityLabel={Strings.auth.backToLogin}
            style={({ pressed }) => [s.backBtn, pressed && { opacity: 0.6 }]}
          >
            <Ionicons name="arrow-back" size={20} color={Colors.text} />
          </Pressable>

          <Text style={s.title}>{Strings.auth.resetPassword}</Text>
          <Text style={s.subtitle}>Enter your new password below.</Text>

          <View style={s.formCard}>
            <Controller
              control={control} name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input label={Strings.auth.newPassword} placeholder={Strings.auth.passwordPlaceholder}
                  secureToggle value={value} onChangeText={onChange} onBlur={onBlur}
                  error={errors.password?.message} />
              )}
            />
            <Controller
              control={control} name="confirmPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input label={Strings.auth.confirmNewPassword} placeholder={Strings.auth.passwordPlaceholder}
                  secureToggle value={value} onChangeText={onChange} onBlur={onBlur}
                  error={errors.confirmPassword?.message} />
              )}
            />
            {error ? <Text style={s.errorText}>{error.message}</Text> : null}
            <Button label={Strings.auth.resetPassword} onPress={handleSubmit(({ password }) => resetPassword({ password }))} loading={isPending} fullWidth />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, justifyContent: 'center' },
  center: { flex: 1, paddingHorizontal: 28, alignItems: 'center', justifyContent: 'center' },
  backBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: Colors.card, borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)', alignItems: 'center',
    justifyContent: 'center', marginBottom: 32,
  },
  title: { fontSize: 26, color: Colors.text, fontFamily: 'Inter_600SemiBold', letterSpacing: -0.7, marginBottom: 6 },
  subtitle: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_400Regular', marginBottom: 24 },
  formCard: {
    backgroundColor: Colors.card, borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  errorText: { fontSize: 12, color: Colors.error, fontFamily: 'Inter_400Regular', textAlign: 'center', marginBottom: 12 },
  errorIcon: {
    width: 80, height: 80, borderRadius: 24, backgroundColor: 'rgba(244,63,94,0.12)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 24,
    borderWidth: 1, borderColor: 'rgba(244,63,94,0.2)',
  },
  successIcon: {
    width: 80, height: 80, borderRadius: 24, alignItems: 'center', justifyContent: 'center',
    marginBottom: 24, borderWidth: 1, borderColor: 'rgba(16,185,129,0.2)',
  },
  stateTitle: { fontSize: 22, color: Colors.text, fontFamily: 'Inter_600SemiBold', letterSpacing: -0.5, marginBottom: 8, textAlign: 'center' },
  stateDesc: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_400Regular', textAlign: 'center', marginBottom: 28, lineHeight: 20 },
});
