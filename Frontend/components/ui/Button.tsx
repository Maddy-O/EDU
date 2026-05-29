import React from 'react';
import { Pressable, Text, ActivityIndicator, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '@/constants/colors';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
  fullWidth?: boolean;
}

const containerVariant: Record<ButtonVariant, ViewStyle> = {
  primary: { backgroundColor: Colors.primaryContainer },
  secondary: { backgroundColor: Colors.surfaceContainerHigh, borderWidth: 1, borderColor: Colors.outlineVariant },
  outline: { borderWidth: 1, borderColor: Colors.primary, backgroundColor: 'transparent' },
  ghost: { backgroundColor: 'transparent' },
};

const textColor: Record<ButtonVariant, string> = {
  primary: '#fff',
  secondary: Colors.text,
  outline: Colors.primary,
  ghost: Colors.muted,
};

const paddingForSize: Record<ButtonSize, ViewStyle> = {
  sm: { paddingHorizontal: 12, paddingVertical: 8 },
  md: { paddingHorizontal: 16, paddingVertical: 12 },
  lg: { paddingHorizontal: 24, paddingVertical: 16 },
};

const fontSizeForSize: Record<ButtonSize, number> = { sm: 13, md: 14, lg: 15 };

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  accessibilityLabel,
  fullWidth = false,
}: ButtonProps) {
  const spinnerColor = variant === 'primary' ? '#fff' : Colors.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="button"
      style={({ pressed }) => [
        s.base,
        containerVariant[variant],
        paddingForSize[size],
        fullWidth && s.fullWidth,
        (disabled || loading) && s.disabled,
        pressed && !disabled && !loading && s.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={spinnerColor} size="small" />
      ) : (
        <Text style={[s.label, { color: textColor[variant], fontSize: fontSizeForSize[size] }]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const s = StyleSheet.create({
  base: { borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  fullWidth: { width: '100%' },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.75 },
  label: { fontFamily: 'Inter_600SemiBold' },
});
