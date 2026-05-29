import React from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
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
import { useCompleteProfile, useCheckUsername } from '@/hooks/useAuth';
import { Colors } from '@/constants/colors';

const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;

const schema = z.object({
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

export default function CompleteProfileScreen() {
  const { mutate: completeProfile, isPending, error } = useCompleteProfile();
  const { watch, control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { username: '', school_name: '', city: '' },
  });

  const username = watch('username', '');
  const { data: usernameAvailable, isFetching: checkingUsername } = useCheckUsername(username);

  const usernameValid = USERNAME_REGEX.test(username);
  const showUnavailable = usernameValid && !checkingUsername && usernameAvailable === false;
  const showAvailable = usernameValid && !checkingUsername && usernameAvailable === true;

  const onSubmit = (data: FormData) => {
    if (showUnavailable) return;
    completeProfile(
      { username: data.username, class: data.class, school_name: data.school_name, city: data.city },
      { onSuccess: () => router.replace('/(tabs)/') },
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 40, paddingBottom: 48 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Heading ─────────────────────────────────────────────────────── */}
          <View style={s.iconWrap}>
            <Ionicons name="person-add-outline" size={28} color={Colors.primary} />
          </View>
          <Text style={s.title}>{Strings.auth.completeProfile}</Text>
          <Text style={s.subtitle}>{Strings.auth.completeProfileDesc}</Text>

          {/* ── Form ────────────────────────────────────────────────────────── */}
          <View style={s.formCard}>
            <Controller
              control={control} name="username"
              render={({ field: { onChange, onBlur, value } }) => (
                <View style={{ marginBottom: 16 }}>
                  <Input
                    label={Strings.auth.username}
                    placeholder={Strings.auth.usernamePlaceholder}
                    value={value} onChangeText={onChange} onBlur={onBlur}
                    autoCapitalize="none"
                    error={errors.username?.message ?? (showUnavailable ? Strings.auth.usernameTaken : undefined)}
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
              control={control} name="class"
              render={({ field: { onChange, value } }) => (
                <ClassSelector label={Strings.auth.selectClass} value={value ?? null} onChange={onChange} error={errors.class?.message} />
              )}
            />
            <Controller
              control={control} name="school_name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input label={Strings.auth.schoolName} placeholder={Strings.auth.schoolPlaceholder}
                  value={value} onChangeText={onChange} onBlur={onBlur} error={errors.school_name?.message} />
              )}
            />
            <Controller
              control={control} name="city"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input label={Strings.auth.city} placeholder={Strings.auth.cityPlaceholder}
                  value={value} onChangeText={onChange} onBlur={onBlur} error={errors.city?.message} />
              )}
            />
          </View>

          {error ? <Text style={s.errorText}>{error.message}</Text> : null}

          <Button
            label={Strings.common.continue}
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
  iconWrap: {
    width: 60, height: 60, borderRadius: 18,
    backgroundColor: `${Colors.primaryContainer}18`,
    borderWidth: 1, borderColor: `${Colors.primaryContainer}28`,
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  title: { fontSize: 26, color: Colors.text, fontFamily: 'Inter_600SemiBold', letterSpacing: -0.7, marginBottom: 6 },
  subtitle: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_400Regular', marginBottom: 24, lineHeight: 20 },
  formCard: {
    backgroundColor: Colors.card, borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', marginBottom: 16,
  },
  usernameStatus: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: -10, marginBottom: 4 },
  statusChecking: { fontSize: 12, color: Colors.muted, fontFamily: 'Inter_400Regular' },
  statusAvailable: { fontSize: 12, color: Colors.success, fontFamily: 'Inter_500Medium' },
  usernameHint: { fontSize: 11, color: Colors.muted, fontFamily: 'Inter_400Regular', marginTop: 2 },
  errorText: { fontSize: 12, color: Colors.error, fontFamily: 'Inter_400Regular', textAlign: 'center', marginBottom: 12 },
});
