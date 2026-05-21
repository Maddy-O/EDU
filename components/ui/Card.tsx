import React from 'react';
import { View, Pressable } from 'react-native';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  className?: string;
  accessibilityLabel?: string;
}

export function Card({ children, onPress, className = '', accessibilityLabel }: CardProps) {
  const base = `bg-card rounded-2xl p-4 shadow-sm ${className}`;

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        className={base}
      >
        {children}
      </Pressable>
    );
  }

  return <View className={base}>{children}</View>;
}
