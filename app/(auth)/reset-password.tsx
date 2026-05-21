import React, { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Ionicons } from '@expo/vector-icons';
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
  });

  const onSubmit = ({ password }: FormData) => {
    resetPassword({ password });
  };

  if (!token) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center px-6">
        <View className="bg-error/10 rounded-full p-5 mb-5">
          <Ionicons name="alert-circle-outline" size={40} color={Colors.error} />
        </View>
        <Text className="text-xl font-bold text-text mb-2 text-center">Invalid Link</Text>
        <Text className="text-sm text-muted text-center mb-8">{Strings.auth.invalidResetLink}</Text>
        <Button
          label={Strings.auth.forgotPassword}
          onPress={() => router.replace('/(auth)/forgot-password')}
          fullWidth
        />
      </SafeAreaView>
    );
  }

  if (done) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center px-6">
        <View className="bg-success/10 rounded-full p-5 mb-5">
          <Ionicons name="checkmark-circle-outline" size={40} color={Colors.success} />
        </View>
        <Text className="text-2xl font-bold text-text mb-2">{Strings.auth.passwordReset}</Text>
        <Text className="text-sm text-muted text-center mb-8">{Strings.auth.passwordResetDesc}</Text>
        <Button
          label={Strings.auth.signIn}
          onPress={() => router.replace('/(auth)/login')}
          fullWidth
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
          <Pressable
            onPress={() => router.replace('/(auth)/login')}
            className="flex-row items-center mb-6"
            accessibilityLabel={Strings.auth.backToLogin}
          >
            <Ionicons name="arrow-back" size={20} color={Colors.muted} />
            <Text className="text-sm text-muted ml-1">{Strings.auth.backToLogin}</Text>
          </Pressable>

          <Text className="text-3xl font-bold text-text mb-2">{Strings.auth.resetPassword}</Text>
          <Text className="text-base text-muted mb-8">Enter your new password below.</Text>

          <Controller
            control={control} name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={Strings.auth.newPassword}
                placeholder={Strings.auth.passwordPlaceholder}
                secureToggle
                value={value} onChangeText={onChange}
                onBlur={onBlur} error={errors.password?.message}
              />
            )}
          />

          <Controller
            control={control} name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label={Strings.auth.confirmNewPassword}
                placeholder={Strings.auth.passwordPlaceholder}
                secureToggle
                value={value} onChangeText={onChange}
                onBlur={onBlur} error={errors.confirmPassword?.message}
              />
            )}
          />

          {error ? (
            <Text className="text-error text-sm mb-4 text-center">{error.message}</Text>
          ) : null}

          <Button
            label={Strings.auth.resetPassword}
            onPress={handleSubmit(onSubmit)}
            loading={isPending}
            fullWidth
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
