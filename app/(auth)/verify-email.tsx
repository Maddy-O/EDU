import React, { useRef, useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { Strings } from '@/constants/strings';
import { useVerifyOtp, useResendOtp } from '@/hooks/useAuth';
import { Colors } from '@/constants/colors';

const OTP_LENGTH = 6;

export default function VerifyEmailScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const [otp, setOtp] = useState('');
  const [resent, setResent] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const { mutate: verify, isPending, error } = useVerifyOtp();
  const { mutate: resend, isPending: resending } = useResendOtp();

  const handleVerify = () => {
    if (otp.length !== OTP_LENGTH || !email) return;
    verify(
      { email, otp },
      { onSuccess: () => router.replace('/(tabs)/') },
    );
  };

  const handleResend = () => {
    if (!email) return;
    resend(email, {
      onSuccess: () => {
        setOtp('');
        setResent(true);
        setTimeout(() => setResent(false), 4000);
      },
    });
  };

  const digits = otp.split('').concat(Array(OTP_LENGTH).fill('')).slice(0, OTP_LENGTH);

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 px-4 justify-center">
        <View className="bg-card rounded-3xl p-8 shadow-sm">
          <View className="items-center mb-6">
            <View className="bg-primary/10 rounded-full p-4 mb-4">
              <Ionicons name="mail-outline" size={36} color={Colors.primary} />
            </View>
            <Text className="text-2xl font-bold text-text mb-1 text-center">
              {Strings.auth.verifyEmail}
            </Text>
            <Text className="text-sm text-muted text-center">
              {Strings.auth.verifyEmailDesc}
            </Text>
            <Text className="text-sm font-semibold text-text text-center mt-1">
              {email}
            </Text>
          </View>

          {/* OTP digit boxes — tap to open keyboard */}
          <Pressable
            onPress={() => inputRef.current?.focus()}
            className="flex-row justify-between mb-6"
            accessibilityLabel="OTP input"
          >
            {digits.map((d, i) => (
              <View
                key={i}
                className={`w-12 h-14 rounded-xl border-2 items-center justify-center ${
                  otp.length === i ? 'border-primary' : d ? 'border-primary/40' : 'border-border'
                }`}
              >
                <Text className="text-xl font-bold text-text">{d}</Text>
              </View>
            ))}
          </Pressable>

          {/* Hidden input that captures keystrokes */}
          <TextInput
            ref={inputRef}
            value={otp}
            onChangeText={(v) => setOtp(v.replace(/[^0-9]/g, '').slice(0, OTP_LENGTH))}
            keyboardType="number-pad"
            maxLength={OTP_LENGTH}
            className="absolute opacity-0 h-0 w-0"
            accessibilityLabel="Enter OTP"
          />

          {error ? (
            <Text className="text-error text-sm text-center mb-4">{error.message}</Text>
          ) : null}

          {resent ? (
            <View className="flex-row justify-center items-center gap-1 mb-4">
              <Ionicons name="checkmark-circle" size={14} color={Colors.success} />
              <Text className="text-sm text-success">{Strings.auth.resendEmailSent}</Text>
            </View>
          ) : null}

          <Button
            label="Verify"
            onPress={handleVerify}
            loading={isPending}
            disabled={otp.length !== OTP_LENGTH}
            fullWidth
          />

          <View className="flex-row justify-center items-center mt-5 gap-1">
            <Text className="text-sm text-muted">Didn't receive it?</Text>
            <Pressable
              onPress={handleResend}
              disabled={resending}
              accessibilityLabel={Strings.auth.resendEmail}
            >
              <Text className="text-sm text-primary font-semibold">
                {resending ? 'Sending...' : Strings.auth.resendEmail}
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => router.replace('/(auth)/login')}
            className="mt-4 items-center"
            accessibilityLabel={Strings.auth.backToLogin}
          >
            <Text className="text-sm text-muted">{Strings.auth.backToLogin}</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
