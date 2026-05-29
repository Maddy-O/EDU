import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';

type BadgeVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'muted';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

const palette: Record<BadgeVariant, { bg: string; text: string }> = {
  primary: { bg: `${Colors.primary}20`, text: Colors.primary },
  secondary: { bg: `${Colors.secondary}20`, text: Colors.secondary },
  success: { bg: `${Colors.success}20`, text: Colors.success },
  warning: { bg: `${Colors.warning}20`, text: Colors.warning },
  error: { bg: `${Colors.error}20`, text: Colors.error },
  muted: { bg: 'rgba(255,255,255,0.06)', text: Colors.muted },
};

export function Badge({ label, variant = 'primary' }: BadgeProps) {
  const { bg, text } = palette[variant];
  return (
    <View style={[s.pill, { backgroundColor: bg }]}>
      <Text style={[s.label, { color: text }]}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' },
  label: { fontSize: 11, fontFamily: 'Inter_600SemiBold', letterSpacing: 0.3 },
});
