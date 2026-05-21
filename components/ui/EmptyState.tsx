import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: keyof typeof Ionicons.glyphMap;
}

export function EmptyState({
  title,
  description,
  icon = 'folder-open-outline',
}: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center px-4">
      <Ionicons name={icon} size={56} color={Colors.muted} />
      <Text className="text-lg font-semibold text-text mt-4 text-center">{title}</Text>
      {description ? (
        <Text className="text-sm text-muted mt-2 text-center">{description}</Text>
      ) : null}
    </View>
  );
}
