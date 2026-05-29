import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message = Strings.common.error, onRetry }: ErrorStateProps) {
  return (
    <View style={s.wrap}>
      <View style={s.iconWrap}>
        <Ionicons name="alert-circle-outline" size={36} color={Colors.error} />
      </View>
      <Text style={s.message}>{message}</Text>
      {onRetry ? (
        <Pressable onPress={onRetry} accessibilityLabel={Strings.common.retry} style={s.retryBtn}>
          <Text style={s.retryText}>{Strings.common.retry}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 48 },
  iconWrap: {
    width: 72, height: 72, borderRadius: 22,
    backgroundColor: `${Colors.error}12`,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
  },
  message: { fontSize: 14, color: Colors.text, fontFamily: 'Inter_500Medium', textAlign: 'center', marginBottom: 20 },
  retryBtn: {
    borderRadius: 12, borderWidth: 1, borderColor: Colors.primary,
    paddingHorizontal: 20, paddingVertical: 10,
  },
  retryText: { fontSize: 13, color: Colors.primary, fontFamily: 'Inter_600SemiBold' },
});
