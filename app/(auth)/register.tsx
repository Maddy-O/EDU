import React from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ClassSelector } from '@/components/ui/ClassSelector';
import { Strings } from '@/constants/strings';
import { useRegister, useCheckUsername } from '@/hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';

const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;

const schema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    username: z
      .string()
      .min(3, 'Min 3 characters')
      .max(20, 'Max 20 characters')
      .regex(USERNAME_REGEX, 'Lowercase letters, numbers, underscore only'),
    email: z.string().email('Enter a valid email'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
    class: z.union([z.literal(9), z.literal(10)], {
      error: 'Select your class',
    }),
    school_name: z.string().min(2, 'Enter your school name'),
    city: z.string().min(2, 'Enter your city'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type FormData = z.infer<typeof schema>;

export default function RegisterScreen() {
  const { mutate: register, isPending, error } = useRegister();
  const { watch, control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const username = watch('username', '');
  const { data: usernameAvailable, isFetching: checkingUsername } =
    useCheckUsername(username);

  const usernameValid = USERNAME_REGEX.test(username);
  const showUnavailable = usernameValid && !checkingUsername && usernameAvailable === false;
  const showAvailable = usernameValid && !checkingUsername && usernameAvailable === true;

  const onSubmit = (data: FormData) => {
    if (showUnavailable) return;
    register(
      { name: data.name, username: data.username, email: data.email,
        password: data.password, class: data.class,
        school_name: data.school_name, city: data.city },
      { onSuccess: () => router.replace({ pathname: '/(auth)/verify-email', params: { email: data.email } }) },
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 32 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text className="text-3xl font-bold text-text mb-1">{Strings.auth.register}</Text>
          <Text className="text-base text-muted mb-8">{Strings.app.tagline}</Text>

          <Controller
            control={control} name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input label={Strings.auth.name} placeholder={Strings.auth.namePlaceholder}
                autoComplete="name" value={value} onChangeText={onChange}
                onBlur={onBlur} error={errors.name?.message} />
            )}
          />

          {/* Username with live availability check */}
          <Controller
            control={control} name="username"
            render={({ field: { onChange, onBlur, value } }) => (
              <View className="mb-4">
                <Input
                  label={Strings.auth.username}
                  placeholder={Strings.auth.usernamePlaceholder}
                  value={value} onChangeText={onChange} onBlur={onBlur}
                  error={errors.username?.message ?? (showUnavailable ? Strings.auth.usernameTaken : undefined)}
                  autoCapitalize="none"
                />
                {usernameValid && (
                  <View className="flex-row items-center gap-1 -mt-3">
                    {checkingUsername ? (
                      <Text className="text-xs text-muted">{Strings.auth.usernameChecking}</Text>
                    ) : showAvailable ? (
                      <>
                        <Ionicons name="checkmark-circle" size={13} color={Colors.success} />
                        <Text className="text-xs text-success">{Strings.auth.usernameAvailable}</Text>
                      </>
                    ) : showUnavailable ? null : null}
                  </View>
                )}
                {!errors.username && (
                  <Text className="text-xs text-muted mt-1">{Strings.auth.usernameHint}</Text>
                )}
              </View>
            )}
          />

          <Controller
            control={control} name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input label={Strings.auth.email} placeholder={Strings.auth.emailPlaceholder}
                keyboardType="email-address" autoComplete="email" value={value}
                onChangeText={onChange} onBlur={onBlur} error={errors.email?.message} />
            )}
          />
          <Controller
            control={control} name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input label={Strings.auth.password} placeholder={Strings.auth.passwordPlaceholder}
                secureToggle value={value} onChangeText={onChange}
                onBlur={onBlur} error={errors.password?.message} />
            )}
          />
          <Controller
            control={control} name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input label={Strings.auth.confirmPassword} placeholder={Strings.auth.passwordPlaceholder}
                secureToggle value={value} onChangeText={onChange}
                onBlur={onBlur} error={errors.confirmPassword?.message} />
            )}
          />

          <Controller
            control={control} name="class"
            render={({ field: { onChange, value } }) => (
              <ClassSelector label={Strings.auth.selectClass}
                value={value ?? null} onChange={onChange}
                error={errors.class?.message} />
            )}
          />

          <Controller
            control={control} name="school_name"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input label={Strings.auth.schoolName} placeholder={Strings.auth.schoolPlaceholder}
                value={value} onChangeText={onChange}
                onBlur={onBlur} error={errors.school_name?.message} />
            )}
          />
          <Controller
            control={control} name="city"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input label={Strings.auth.city} placeholder={Strings.auth.cityPlaceholder}
                value={value} onChangeText={onChange}
                onBlur={onBlur} error={errors.city?.message} />
            )}
          />

          {error ? (
            <Text className="text-error text-sm mb-4 text-center">{error.message}</Text>
          ) : null}

          <Button label={Strings.auth.register} onPress={handleSubmit(onSubmit)}
            loading={isPending} disabled={showUnavailable} fullWidth />

          <View className="flex-row justify-center mt-6">
            <Text className="text-muted text-sm">{Strings.auth.hasAccount} </Text>
            <Link href="/(auth)/login" asChild>
              <Text className="text-primary text-sm font-semibold">{Strings.auth.signIn}</Text>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
