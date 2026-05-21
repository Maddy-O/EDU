import React, { useState } from 'react';
import { View, TextInput, Text, Pressable, TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  secureToggle?: boolean;
}

export function Input({ label, error, secureToggle = false, secureTextEntry, ...rest }: InputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isSecure = secureToggle ? !showPassword : (secureTextEntry ?? false);

  return (
    <View className="mb-4">
      {label ? (
        <Text className="text-sm font-medium text-text mb-1">{label}</Text>
      ) : null}
      <View
        className={`flex-row items-center bg-card border rounded-xl px-3 ${
          error ? 'border-error' : 'border-muted/30'
        }`}
      >
        <TextInput
          className="flex-1 py-3 text-base text-text"
          placeholderTextColor={Colors.muted}
          secureTextEntry={isSecure}
          autoCapitalize="none"
          {...rest}
        />
        {secureToggle ? (
          <Pressable
            onPress={() => setShowPassword((v) => !v)}
            accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={Colors.muted}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text className="text-xs text-error mt-1">{error}</Text> : null}
    </View>
  );
}
