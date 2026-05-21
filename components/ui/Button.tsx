import React from 'react';
import { Pressable, Text, ActivityIndicator } from 'react-native';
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

const variantClasses: Record<ButtonVariant, { container: string; text: string }> = {
  primary: {
    container: 'bg-primary rounded-2xl items-center justify-center',
    text: 'text-white font-semibold',
  },
  secondary: {
    container: 'bg-secondary rounded-2xl items-center justify-center',
    text: 'text-white font-semibold',
  },
  outline: {
    container: 'border border-primary rounded-2xl items-center justify-center bg-transparent',
    text: 'text-primary font-semibold',
  },
  ghost: {
    container: 'rounded-2xl items-center justify-center bg-transparent',
    text: 'text-primary font-semibold',
  },
};

const sizeClasses: Record<ButtonSize, { container: string; text: string }> = {
  sm: { container: 'px-3 py-2', text: 'text-sm' },
  md: { container: 'px-4 py-3', text: 'text-base' },
  lg: { container: 'px-6 py-4', text: 'text-lg' },
};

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
  const { container, text } = variantClasses[variant];
  const { container: sizeContainer, text: sizeText } = sizeClasses[size];
  const opacity = disabled || loading ? 'opacity-50' : 'opacity-100';
  const width = fullWidth ? 'w-full' : '';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="button"
      className={`${container} ${sizeContainer} ${opacity} ${width}`}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'outline' || variant === 'ghost' ? Colors.primary : '#fff'}
          size="small"
        />
      ) : (
        <Text className={`${text} ${sizeText}`}>{label}</Text>
      )}
    </Pressable>
  );
}
