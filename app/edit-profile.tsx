import React from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, Pressable } from 'react-native';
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
    <SafeAreaView className="flex-1 bg-bg">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Header */}
        <View className="flex-row items-center px-4 pt-2 pb-4">
          <Pressable onPress={() => router.back()} accessibilityLabel="Go back" className="mr-3">
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </Pressable>
          <Text className="text-xl font-bold text-text flex-1">Edit Profile</Text>
        </View>

        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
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
              <View className="mb-4">
                <Input
                  label={Strings.auth.username}
                  placeholder={Strings.auth.usernamePlaceholder}
                  value={value} onChangeText={onChange} onBlur={onBlur}
                  error={errors.username?.message ?? (showUnavailable ? Strings.auth.usernameTaken : undefined)}
                  autoCapitalize="none"
                />
                {usernameChanged && usernameValid && (
                  <View className="flex-row items-center gap-1 -mt-3">
                    {checkingUsername ? (
                      <Text className="text-xs text-muted">{Strings.auth.usernameChecking}</Text>
                    ) : showAvailable ? (
                      <>
                        <Ionicons name="checkmark-circle" size={13} color={Colors.success} />
                        <Text className="text-xs text-success">{Strings.auth.usernameAvailable}</Text>
                      </>
                    ) : null}
                  </View>
                )}
              </View>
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
