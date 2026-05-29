import React, { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Strings } from '@/constants/strings';
import { useForgotPassword } from '@/hooks/useAuth';
import { Colors } from '@/constants/colors';

const schema = z.object({ email: z.string().email('Enter a valid email') });
type FormData = z.infer<typeof schema>;

export default function ForgotPasswordScreen() {
  const [sent, setSent] = useState(false);
  const { mutate: forgotPassword, isPending, error } = useForgotPassword();
  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema), defaultValues: { email: '' } });

  const onSubmit = ({ email }: FormData) => {
    forgotPassword(email, { onSuccess: () => setSent(true) });
  };

  if (sent) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
        <View style={s.center}>
          <LinearGradient
            colors={['rgba(16,185,129,0.2)', 'rgba(16,185,129,0.08)']}
            style={s.successIcon}
          >
            <Ionicons name="mail-outline" size={36} color={Colors.success} />
          </LinearGradient>
          <Text style={s.sentTitle}>{Strings.auth.resetEmailSent}</Text>
          <Text style={s.sentDesc}>{Strings.auth.resetEmailSentDesc}</Text>
          <View style={{ width: '100%', marginTop: 8 }}>
            <Button label={Strings.auth.backToLogin} onPress={() => router.replace('/(auth)/login')} fullWidth />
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
            onPress={() => router.back()}
            accessibilityLabel="Go back"
            style={({ pressed }) => [s.backBtn, pressed && { opacity: 0.6 }]}
          >
            <Ionicons name="arrow-back" size={20} color={Colors.text} />
          </Pressable>

          <Text style={s.title}>{Strings.auth.resetPassword}</Text>
          <Text style={s.subtitle}>Enter your email and we'll send you a reset link.</Text>

          <View style={s.formCard}>
            <Controller
              control={control} name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label={Strings.auth.email}
                  placeholder={Strings.auth.emailPlaceholder}
                  keyboardType="email-address"
                  autoComplete="email"
                  value={value} onChangeText={onChange} onBlur={onBlur}
                  error={errors.email?.message}
                />
              )}
            />
            {error ? <Text style={s.errorText}>{error.message}</Text> : null}
            <Button label={Strings.auth.sendResetLink} onPress={handleSubmit(onSubmit)} loading={isPending} fullWidth />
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
  successIcon: {
    width: 80, height: 80, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 24, borderWidth: 1, borderColor: 'rgba(16,185,129,0.2)',
  },
  sentTitle: { fontSize: 22, color: Colors.text, fontFamily: 'Inter_600SemiBold', letterSpacing: -0.5, marginBottom: 8, textAlign: 'center' },
  sentDesc: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_400Regular', textAlign: 'center', marginBottom: 16, lineHeight: 20 },
});
