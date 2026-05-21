import React from 'react';
import { View, Text, Pressable } from 'react-native';

interface ClassSelectorProps {
  label: string;
  value: 9 | 10 | null;
  onChange: (cls: 9 | 10) => void;
  error?: string;
}

export function ClassSelector({ label, value, onChange, error }: ClassSelectorProps) {
  return (
    <View className="mb-4">
      <Text className="text-sm font-medium text-text mb-2">{label}</Text>
      <View className="flex-row gap-3">
        {([9, 10] as const).map((cls) => {
          const selected = value === cls;
          return (
            <Pressable
              key={cls}
              onPress={() => onChange(cls)}
              accessibilityLabel={`Class ${cls}`}
              accessibilityRole="button"
              className={`flex-1 py-4 rounded-2xl items-center justify-center border-2 ${
                selected
                  ? 'bg-primary border-primary'
                  : 'bg-card border-muted/30'
              }`}
            >
              <Text
                className={`text-xl font-bold ${selected ? 'text-white' : 'text-text'}`}
              >
                {cls}
              </Text>
              <Text
                className={`text-xs mt-1 ${selected ? 'text-white/80' : 'text-muted'}`}
              >
                Class {cls}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text className="text-xs text-error mt-1">{error}</Text> : null}
    </View>
  );
}
