import React, { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Strings } from '@/constants/strings';
import { useForgotPassword } from '@/hooks/useAuth';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
});
type FormData = z.infer<typeof schema>;

export default function ForgotPasswordScreen() {
  const [sent, setSent] = useState(false);
  const { mutate: forgotPassword, isPending, error } = useForgotPassword();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = ({ email }: FormData) => {
    forgotPassword(email, { onSuccess: () => setSent(true) });
  };

  if (sent) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center px-4">
        <Text className="text-2xl font-bold text-text mb-2">{Strings.auth.resetEmailSent}</Text>
        <Text className="text-base text-muted text-center mb-8">
          {Strings.auth.resetEmailSentDesc}
        </Text>
        <Button
          label={Strings.auth.backToLogin}
          onPress={() => router.replace('/(auth)/login')}
          variant="outline"
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <View className="flex-1 px-4 justify-center">
          <Button
            label={Strings.common.back}
            onPress={() => router.back()}
            variant="ghost"
            size="sm"
            accessibilityLabel="Go back"
          />

          <Text className="text-3xl font-bold text-text mb-2 mt-4">
            {Strings.auth.resetPassword}
          </Text>
          <Text className="text-base text-muted mb-8">
            Enter your email and we'll send you a reset link.
          </Text>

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

          {error ? (
            <Text className="text-error text-sm mb-4 text-center">
              {error.message}
            </Text>
          ) : null}

          <Button
            label={Strings.auth.sendResetLink}
            onPress={handleSubmit(onSubmit)}
            loading={isPending}
            fullWidth
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
