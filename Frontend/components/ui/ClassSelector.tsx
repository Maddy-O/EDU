import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';

interface ClassSelectorProps {
  label: string;
  value: 9 | 10 | null;
  onChange: (cls: 9 | 10) => void;
  error?: string;
}

export function ClassSelector({ label, value, onChange, error }: ClassSelectorProps) {
  return (
    <View style={s.wrap}>
      <Text style={s.label}>{label}</Text>
      <View style={s.row}>
        {([9, 10] as const).map((cls) => {
          const selected = value === cls;
          return (
            <Pressable
              key={cls}
              onPress={() => onChange(cls)}
              accessibilityLabel={`Class ${cls}`}
              accessibilityRole="button"
              style={({ pressed }) => [
                s.option,
                selected ? s.optionSelected : s.optionIdle,
                pressed && s.pressed,
              ]}
            >
              <Text style={[s.optNum, selected && s.optNumSelected]}>{cls}</Text>
              <Text style={[s.optLabel, selected && s.optLabelSelected]}>Class {cls}</Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { marginBottom: 16 },
  label: { fontSize: 12, color: Colors.muted, fontFamily: 'Inter_500Medium', marginBottom: 10, letterSpacing: 0.2 },
  row: { flexDirection: 'row', gap: 12 },
  option: {
    flex: 1, paddingVertical: 16, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1,
  },
  optionIdle: { backgroundColor: Colors.surfaceContainerHigh, borderColor: Colors.outlineVariant },
  optionSelected: { backgroundColor: `${Colors.primaryContainer}22`, borderColor: Colors.primary },
  pressed: { opacity: 0.8 },
  optNum: { fontSize: 22, fontFamily: 'Inter_600SemiBold', color: Colors.text },
  optNumSelected: { color: Colors.primary },
  optLabel: { fontSize: 11, color: Colors.muted, fontFamily: 'Inter_400Regular', marginTop: 2 },
  optLabelSelected: { color: Colors.primary },
  error: { fontSize: 12, color: Colors.error, fontFamily: 'Inter_400Regular', marginTop: 6 },
});
