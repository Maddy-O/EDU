import React from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useChapters } from '@/hooks/usePractice';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';
import { MOCK_CHAPTERS } from '@/constants/mockPracticeData';

export default function ChaptersScreen() {
  const { subject, label } = useLocalSearchParams<{ subject: string; label: string }>();
  const { data: apiChapters, isLoading, isError, error, refetch } = useChapters(subject);

  const isScience = subject === 'science';
  const subjectColor = isScience ? Colors.success : Colors.primary;
  const subjectBg = isScience ? '#4CAF5015' : '#6C63FF15';
  const subjectIcon = isScience ? 'flask-outline' : 'calculator-outline';

  // Fall back to mock CBSE data when API has no data yet
  const chapters = apiChapters?.length ? apiChapters : (MOCK_CHAPTERS[subject] ?? []);
  const isUsingMock = !apiChapters?.length && chapters.length > 0;

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator size="large" color={Colors.primary} />
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center px-8">
        <Ionicons name="alert-circle-outline" size={48} color={Colors.muted} />
        <Text className="text-base font-semibold text-text mt-4 mb-2">{Strings.common.error}</Text>
        <Text className="text-sm text-muted text-center">{(error as Error)?.message}</Text>
        <Pressable
          onPress={() => refetch()}
          accessibilityLabel={Strings.common.retry}
          className="mt-6 bg-primary px-6 py-3 rounded-2xl"
        >
          <Text className="text-white font-semibold">{Strings.common.retry}</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      {/* Header */}
      <View className="flex-row items-center px-4 pt-2 pb-4">
        <Pressable onPress={() => router.back()} accessibilityLabel="Go back" className="mr-3">
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </Pressable>
        <View className="rounded-xl p-2 mr-3" style={{ backgroundColor: subjectBg }}>
          <Ionicons name={subjectIcon as 'flask-outline'} size={20} color={subjectColor} />
        </View>
        <View className="flex-1">
          <Text className="text-xl font-bold text-text">{label ?? subject}</Text>
          <Text className="text-xs text-muted">CBSE Class 9 &amp; 10</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-sm text-muted">{chapters.length} chapters</Text>
          {isUsingMock && (
            <View className="bg-warning/10 px-2.5 py-1 rounded-full">
              <Text className="text-xs font-medium text-warning">Sample data</Text>
            </View>
          )}
        </View>

        {chapters.map((chapter, idx) => (
          <Pressable
            key={chapter.name}
            onPress={() =>
              router.push({
                pathname: '/practice/topics',
                params: { subject, chapter: chapter.name, subjectLabel: label },
              })
            }
            accessibilityLabel={chapter.name}
            className="bg-card border border-border rounded-2xl px-4 py-4 mb-3 flex-row items-center"
          >
            <View
              className="w-9 h-9 rounded-xl items-center justify-center mr-3"
              style={{ backgroundColor: subjectBg }}
            >
              <Text className="text-sm font-bold" style={{ color: subjectColor }}>
                {idx + 1}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-text">{chapter.name}</Text>
              {chapter.topic_count != null && (
                <Text className="text-xs text-muted mt-0.5">{chapter.topic_count} topics</Text>
              )}
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.muted} />
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
