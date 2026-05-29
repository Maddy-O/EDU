import React from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ClassSelector } from '@/components/ui/ClassSelector';
import { Strings } from '@/constants/strings';
import { useAuthStore } from '@/stores/authStore';
import { useUpdateProfile, useCheckUsername } from '@/hooks/useAuth';
import { Colors } from '@/constants/colors';

const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  username: z
    .string()
    .min(3, 'Min 3 characters')
    .max(20, 'Max 20 characters')
    .regex(USERNAME_REGEX, 'Lowercase letters, numbers, underscore only'),
  class: z.union([z.literal(9), z.literal(10)], { error: 'Select your class' }),
  school_name: z.string().min(2, 'Enter your school name'),
  city: z.string().min(2, 'Enter your city'),
});

type FormData = z.infer<typeof schema>;

export default function EditProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const { mutate: updateProfile, isPending, error } = useUpdateProfile();

  const { watch, control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name ?? '',
      username: user?.username ?? '',
      class: user?.class ?? undefined,
      school_name: user?.school_name ?? '',
      city: user?.city ?? '',
    },
  });

  const username = watch('username', '');
  const usernameChanged = username !== user?.username;
  const { data: usernameAvailable, isFetching: checkingUsername } =
    useCheckUsername(usernameChanged ? username : '');

  const usernameValid = USERNAME_REGEX.test(username);
  const showUnavailable = usernameChanged && usernameValid && !checkingUsername && usernameAvailable === false;
  const showAvailable = usernameChanged && usernameValid && !checkingUsername && usernameAvailable === true;

  const onSubmit = (data: FormData) => {
    if (showUnavailable) return;
    updateProfile(
      { name: data.name, username: data.username, class: data.class,
        school_name: data.school_name, city: data.city },
      { onSuccess: () => router.back() },
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>

        {/* Header */}
        <View style={s.header}>
          <Pressable onPress={() => router.back()} accessibilityLabel="Go back" style={s.backBtn}>
            <Ionicons name="arrow-back" size={20} color={Colors.text} />
          </Pressable>
          <Text style={s.headerTitle}>Edit Profile</Text>
        </View>

        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Form card */}
          <View style={s.card}>
            <Text style={s.sectionLabel}>Personal Info</Text>

            <Controller
              control={control} name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label={Strings.auth.name}
                  placeholder={Strings.auth.namePlaceholder}
                  autoComplete="name"
                  value={value} onChangeText={onChange} onBlur={onBlur}
                  error={errors.name?.message}
                />
              )}
            />

            <Controller
              control={control} name="username"
              render={({ field: { onChange, onBlur, value } }) => (
                <View>
                  <Input
                    label={Strings.auth.username}
                    placeholder={Strings.auth.usernamePlaceholder}
                    value={value} onChangeText={onChange} onBlur={onBlur}
                    error={errors.username?.message ?? (showUnavailable ? Strings.auth.usernameTaken : undefined)}
                    autoCapitalize="none"
                  />
                  {usernameChanged && usernameValid && (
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
                </View>
              )}
            />
          </View>

          {/* Class card */}
          <View style={s.card}>
            <Text style={s.sectionLabel}>School Info</Text>

            <Controller
              control={control} name="class"
              render={({ field: { onChange, value } }) => (
                <ClassSelector
                  label={Strings.auth.selectClass}
                  value={value ?? null} onChange={onChange}
                  error={errors.class?.message}
                />
              )}
            />

            <Controller
              control={control} name="school_name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label={Strings.auth.schoolName}
                  placeholder={Strings.auth.schoolPlaceholder}
                  value={value} onChangeText={onChange} onBlur={onBlur}
                  error={errors.school_name?.message}
                />
              )}
            />

            <Controller
              control={control} name="city"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label={Strings.auth.city}
                  placeholder={Strings.auth.cityPlaceholder}
                  value={value} onChangeText={onChange} onBlur={onBlur}
                  error={errors.city?.message}
                />
              )}
            />
          </View>

          {error ? (
            <Text style={s.apiError}>{error.message}</Text>
          ) : null}

          <Button
            label={Strings.common.save}
            onPress={handleSubmit(onSubmit)}
            loading={isPending}
            disabled={showUnavailable}
            fullWidth
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16, gap: 12 },
  backBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: Colors.surfaceContainerHigh,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, color: Colors.text, fontFamily: 'Inter_600SemiBold', letterSpacing: -0.3 },
  card: {
    backgroundColor: Colors.card, borderRadius: 18, padding: 18,
    marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  sectionLabel: {
    fontSize: 10, color: Colors.muted, fontFamily: 'Inter_600SemiBold',
    letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 16,
  },
  usernameStatus: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: -10, marginBottom: 16 },
  statusChecking: { fontSize: 12, color: Colors.muted, fontFamily: 'Inter_400Regular' },
  statusAvailable: { fontSize: 12, color: Colors.success, fontFamily: 'Inter_500Medium' },
  apiError: { fontSize: 13, color: Colors.error, fontFamily: 'Inter_400Regular', textAlign: 'center', marginBottom: 16 },
});
