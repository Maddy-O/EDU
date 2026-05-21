import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Button } from './Button';
import { Strings } from '@/constants/strings';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message = Strings.common.error, onRetry }: ErrorStateProps) {
  return (
    <View className="flex-1 items-center justify-center px-4">
      <Ionicons name="alert-circle-outline" size={48} color={Colors.error} />
      <Text className="text-base text-text font-medium mt-3 text-center">{message}</Text>
      {onRetry ? (
        <View className="mt-4">
          <Button label={Strings.common.retry} onPress={onRetry} variant="outline" />
        </View>
      ) : null}
    </View>
  );
}
