import React, { useState } from 'react';
import { View, TextInput, Text, Pressable, TextInputProps, StyleSheet } from 'react-native';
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
    <View style={s.wrap}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <View style={[s.field, error ? s.fieldError : s.fieldNormal]}>
        <TextInput
          style={s.input}
          placeholderTextColor={Colors.outlineVariant}
          selectionColor={Colors.primary}
          secureTextEntry={isSecure}
          autoCapitalize="none"
          {...rest}
        />
        {secureToggle ? (
          <Pressable
            onPress={() => setShowPassword((v) => !v)}
            accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
            hitSlop={8}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={18}
              color={Colors.outlineVariant}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { marginBottom: 16 },
  label: { fontSize: 12, color: Colors.muted, fontFamily: 'Inter_500Medium', marginBottom: 8, letterSpacing: 0.2 },
  field: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: 12, borderWidth: 1, paddingHorizontal: 14,
  },
  fieldNormal: { borderColor: Colors.outlineVariant },
  fieldError: { borderColor: Colors.error },
  input: {
    flex: 1, paddingVertical: 13, fontSize: 14,
    color: Colors.text, fontFamily: 'Inter_400Regular',
  },
  error: { fontSize: 12, color: Colors.error, fontFamily: 'Inter_400Regular', marginTop: 6 },
});
