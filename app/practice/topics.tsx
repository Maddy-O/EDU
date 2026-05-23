import React from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTopicsInChapter } from '@/hooks/usePractice';
import { getLastRawPayload } from '@/services/practice';
import { useAuthStore } from '@/stores/authStore';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';

export default function TopicsScreen() {
  const { subject, chapter, subjectLabel } = useLocalSearchParams<{
    subject: string;
    chapter: string;
    subjectLabel: string;
  }>();
  const cls = useAuthStore((s) => s.user?.class);
  const { data: apiTopics, isLoading, isError, error, refetch } = useTopicsInChapter(
    subject,
    chapter,
  );

  const topics = apiTopics ?? [];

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
      <View className="px-4 pt-2 pb-4">
        <View className="flex-row items-center mb-1">
          <Pressable onPress={() => router.back()} accessibilityLabel="Go back" className="mr-3">
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </Pressable>
          <Text className="text-xl font-bold text-text flex-1" numberOfLines={1}>
            {chapter}
          </Text>
        </View>
        <Text className="text-xs text-muted ml-9">
          {subjectLabel ?? subject}{cls ? ` · Class ${cls}` : ''}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-sm text-muted">
            {topics.length === 0 ? 'No topics' : `${topics.length} topics · tap to choose mode`}
          </Text>
        </View>

        {topics.length === 0 ? (
          <View className="bg-card border border-border rounded-2xl p-8 items-center">
            <Ionicons name="folder-open-outline" size={40} color={Colors.muted} />
            <Text className="text-base font-semibold text-text mt-3">No topics for this chapter</Text>
            <Text className="text-sm text-muted mt-1 text-center">
              The backend has no topics under "{chapter}".
            </Text>
            <View className="bg-bg border border-border rounded-xl p-3 mt-4 w-full">
              <Text className="text-[10px] font-semibold text-muted uppercase tracking-wide mb-1">
                Raw API response
              </Text>
              <Text className="text-xs font-mono text-text" selectable>
                {JSON.stringify(getLastRawPayload(`topics:${subject}:${chapter}:${cls ?? 'any'}`), null, 2) ?? '(no response captured)'}
              </Text>
            </View>
          </View>
        ) : null}

        {topics.map((topic) => (
          <Pressable
            key={topic.id}
            onPress={() =>
              router.push({
                pathname: '/practice/sets',
                params: {
                  topicId: topic.id,
                  topicName: topic.name,
                  chapter,
                  subject,
                },
              })
            }
            accessibilityLabel={topic.name}
            className="bg-card border border-border rounded-2xl px-4 py-4 mb-3 flex-row items-center"
          >
            <View className="bg-primary/10 rounded-xl p-2.5 mr-4">
              <Ionicons name="book-outline" size={20} color={Colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-text">{topic.name}</Text>
              {topic.question_count != null && (
                <Text className="text-xs text-muted mt-0.5">
                  {topic.question_count} {Strings.practice.questions}
                </Text>
              )}
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.muted} />
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
