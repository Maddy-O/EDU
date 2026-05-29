import React from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ClassSelector } from '@/components/ui/ClassSelector';
import { Strings } from '@/constants/strings';
import { useRegister, useCheckUsername } from '@/hooks/useAuth';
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
    class: z.union([z.literal(9), z.literal(10)], { error: 'Select your class' }),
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
    defaultValues: { name: '', username: '', email: '', password: '', confirmPassword: '', school_name: '', city: '' },
  });

  const username = watch('username', '');
  const { data: usernameAvailable, isFetching: checkingUsername } = useCheckUsername(username);

  const usernameValid = USERNAME_REGEX.test(username);
  const showUnavailable = usernameValid && !checkingUsername && usernameAvailable === false;
  const showAvailable = usernameValid && !checkingUsername && usernameAvailable === true;

  const onSubmit = (data: FormData) => {
    if (showUnavailable) return;
    register(
      {
        name: data.name, username: data.username, email: data.email,
        password: data.password, class: data.class,
        school_name: data.school_name, city: data.city,
      },
      { onSuccess: () => router.replace({ pathname: '/(auth)/verify-email', params: { email: data.email } }) },
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 48 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Back nav ──────────────────────────────────────────────────── */}
          <Pressable
            onPress={() => router.back()}
            accessibilityLabel="Go back"
            style={({ pressed }) => [s.backBtn, pressed && { opacity: 0.6 }]}
          >
            <Ionicons name="arrow-back" size={22} color={Colors.text} />
          </Pressable>

          {/* ── Heading ───────────────────────────────────────────────────── */}
          <Text style={s.title}>{Strings.auth.register}</Text>
          <Text style={s.subtitle}>{Strings.app.tagline}</Text>

          {/* ── Form ──────────────────────────────────────────────────────── */}
          <View style={s.formCard}>
            <Text style={s.sectionHead}>Personal</Text>

            <Controller
              control={control} name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input label={Strings.auth.name} placeholder={Strings.auth.namePlaceholder}
                  autoComplete="name" value={value} onChangeText={onChange}
                  onBlur={onBlur} error={errors.name?.message} />
              )}
            />

            <Controller
              control={control} name="username"
              render={({ field: { onChange, onBlur, value } }) => (
                <View style={{ marginBottom: 16 }}>
                  <Input
                    label={Strings.auth.username}
                    placeholder={Strings.auth.usernamePlaceholder}
                    value={value} onChangeText={onChange} onBlur={onBlur}
                    error={errors.username?.message ?? (showUnavailable ? Strings.auth.usernameTaken : undefined)}
                    autoCapitalize="none"
                  />
                  {usernameValid && (
                    <View style={s.usernameStatus}>
                      {checkingUsername ? (
                        <Text style={s.statusChecking}>{Strings.auth.usernameChecking}</Text>
                      ) : showAvailable ? (
                        <>
                          <Ionicons name="checkmark-circle" size={13} color={Colors.success} />
                          <Text style={s.statusAvailable}>{Strings.auth.usernameAvailable}</Text>
                        </>
                      ) : null}
                    </View>
                  )}
                  {!errors.username && (
                    <Text style={s.usernameHint}>{Strings.auth.usernameHint}</Text>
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
          </View>

          <View style={s.formCard}>
            <Text style={s.sectionHead}>Security</Text>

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
          </View>

          <View style={s.formCard}>
            <Text style={s.sectionHead}>School Info</Text>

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
          </View>

          {error ? (
            <Text style={s.errorText}>{error.message}</Text>
          ) : null}

          <Button
            label={Strings.auth.register}
            onPress={handleSubmit(onSubmit)}
            loading={isPending}
            disabled={showUnavailable}
            fullWidth
          />

          <View style={s.switchRow}>
            <Text style={s.switchText}>{Strings.auth.hasAccount} </Text>
            <Link href="/(auth)/login" asChild>
              <Text style={s.switchLink}>{Strings.auth.signIn}</Text>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 26,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.7,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
    marginBottom: 24,
  },
  formCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  sectionHead: {
    fontSize: 10,
    color: Colors.muted,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 16,
  },
  usernameStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: -10,
    marginBottom: 4,
  },
  statusChecking: {
    fontSize: 12,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
  },
  statusAvailable: {
    fontSize: 12,
    color: Colors.success,
    fontFamily: 'Inter_500Medium',
  },
  usernameHint: {
    fontSize: 11,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  errorText: {
    fontSize: 12,
    color: Colors.error,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginBottom: 12,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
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
