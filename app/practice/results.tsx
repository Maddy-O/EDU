import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';
import { PracticeMode } from '@/types';

export default function ResultsScreen() {
  const { score, total, mode, topicId } = useLocalSearchParams<{
    score: string; total: string; mode: PracticeMode; topicId: string;
  }>();

  const s = Number(score);
  const t = Number(total);
  const pct = t > 0 ? Math.round((s / t) * 100) : 0;

  const grade = pct >= 80 ? 'Excellent!' : pct >= 60 ? 'Good job!' : pct >= 40 ? 'Keep going!' : 'Needs work';
  const gradeColor = pct >= 80 ? Colors.success : pct >= 60 ? Colors.primary : pct >= 40 ? Colors.warning : Colors.error;
  const gradeIcon = pct >= 80 ? 'trophy' : pct >= 60 ? 'star' : pct >= 40 ? 'trending-up' : 'refresh';

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 px-4 justify-center">
        <View className="bg-card rounded-3xl p-8 shadow-sm items-center">
          {/* Grade icon */}
          <View className="rounded-full p-5 mb-4" style={{ backgroundColor: `${gradeColor}20` }}>
            <Ionicons name={gradeIcon as any} size={44} color={gradeColor} />
          </View>

          <Text className="text-2xl font-bold text-text mb-1">{Strings.practice.results}</Text>
          <Text className="text-base font-semibold mb-6" style={{ color: gradeColor }}>{grade}</Text>

          {/* Score ring */}
          <View className="items-center mb-6">
            <Text className="text-5xl font-bold text-text">{pct}%</Text>
            <Text className="text-sm text-muted mt-1">
              {s} / {t} {Strings.practice.questions} correct
            </Text>
          </View>

          {/* Mode badge */}
          <View className="bg-primary/10 px-4 py-1.5 rounded-full mb-8">
            <Text className="text-sm font-semibold text-primary capitalize">{mode} mode</Text>
          </View>

          {/* Actions */}
          <Pressable
            onPress={() => router.replace({ pathname: '/practice/[topicId]', params: { topicId, mode } })}
            accessibilityLabel={Strings.practice.practiceAgain}
            className="bg-primary w-full rounded-2xl py-4 items-center mb-3"
          >
            <Text className="text-white font-bold text-base">{Strings.practice.practiceAgain}</Text>
          </Pressable>

          <Pressable
            onPress={() => router.replace('/(tabs)/practice')}
            accessibilityLabel={Strings.practice.backToTopics}
            className="w-full rounded-2xl py-4 items-center border border-border"
          >
            <Text className="text-text font-semibold text-base">{Strings.practice.backToTopics}</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
