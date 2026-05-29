import React, { useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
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
    verify({ email, otp }, { onSuccess: () => router.replace('/(tabs)/') });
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
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <View style={s.container}>

        {/* ── Icon ─────────────────────────────────────────────────────────── */}
        <LinearGradient
          colors={['rgba(99,102,241,0.22)', 'rgba(139,92,246,0.22)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={s.iconCircle}
        >
          <Ionicons name="mail-outline" size={34} color={Colors.primary} />
        </LinearGradient>

        {/* ── Copy ─────────────────────────────────────────────────────────── */}
        <Text style={s.title}>{Strings.auth.verifyEmail}</Text>
        <Text style={s.desc}>{Strings.auth.verifyEmailDesc}</Text>
        <Text style={s.emailLabel}>{email}</Text>

        {/* ── OTP box ──────────────────────────────────────────────────────── */}
        <Pressable
          onPress={() => inputRef.current?.focus()}
          style={s.otpRow}
          accessibilityLabel="OTP input"
        >
          {digits.map((d, i) => {
            const isActive = otp.length === i;
            const isFilled = !!d;
            return (
              <View
                key={i}
                style={[
                  s.otpBox,
                  isActive && s.otpBoxActive,
                  isFilled && !isActive && s.otpBoxFilled,
                ]}
              >
                <Text style={s.otpDigit}>{d}</Text>
              </View>
            );
          })}
        </Pressable>

        {/* Hidden input */}
        <TextInput
          ref={inputRef}
          value={otp}
          onChangeText={(v) => setOtp(v.replace(/[^0-9]/g, '').slice(0, OTP_LENGTH))}
          keyboardType="number-pad"
          maxLength={OTP_LENGTH}
          style={{ position: 'absolute', opacity: 0, height: 0, width: 0 }}
          accessibilityLabel="Enter OTP"
        />

        {/* ── Feedback ─────────────────────────────────────────────────────── */}
        {error ? (
          <Text style={s.errorText}>{error.message}</Text>
        ) : null}

        {resent ? (
          <View style={s.resentRow}>
            <Ionicons name="checkmark-circle" size={14} color={Colors.success} />
            <Text style={s.resentText}>{Strings.auth.resendEmailSent}</Text>
          </View>
        ) : null}

        {/* ── Actions ──────────────────────────────────────────────────────── */}
        <View style={s.actionsWrap}>
          <Button
            label="Verify"
            onPress={handleVerify}
            loading={isPending}
            disabled={otp.length !== OTP_LENGTH}
            fullWidth
          />

          <View style={s.resendRow}>
            <Text style={s.resendText}>Didn't receive it? </Text>
            <Pressable
              onPress={handleResend}
              disabled={resending}
              accessibilityLabel={Strings.auth.resendEmail}
            >
              <Text style={s.resendLink}>
                {resending ? 'Sending…' : Strings.auth.resendEmail}
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => router.replace('/(auth)/login')}
            style={s.backLink}
            accessibilityLabel={Strings.auth.backToLogin}
          >
            <Text style={s.backLinkText}>{Strings.auth.backToLogin}</Text>
          </Pressable>
        </View>

      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(99,102,241,0.2)',
  },
  title: {
    fontSize: 22,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.5,
    marginBottom: 8,
    textAlign: 'center',
  },
  desc: {
    fontSize: 13,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginBottom: 6,
  },
  emailLabel: {
    fontSize: 13,
    color: Colors.primary,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
    marginBottom: 32,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 8,
    marginBottom: 24,
  },
  otpBox: {
    flex: 1,
    height: 56,
    borderRadius: 14,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBoxActive: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(99,102,241,0.08)',
  },
  otpBoxFilled: {
    borderColor: 'rgba(99,102,241,0.35)',
    backgroundColor: 'rgba(99,102,241,0.06)',
  },
  otpDigit: {
    fontSize: 22,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
  },
  errorText: {
    fontSize: 12,
    color: Colors.error,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginBottom: 12,
  },
  resentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  resentText: {
    fontSize: 12,
    color: Colors.success,
    fontFamily: 'Inter_500Medium',
  },
  actionsWrap: {
    width: '100%',
  },
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  resendText: {
    fontSize: 13,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
  },
  resendLink: {
    fontSize: 13,
    color: Colors.primary,
    fontFamily: 'Inter_600SemiBold',
  },
  backLink: {
    alignItems: 'center',
    marginTop: 14,
  },
  backLinkText: {
    fontSize: 13,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
  },
});
