import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTopicsInChapter } from '@/hooks/usePractice';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';
import { getMockTopics } from '@/constants/mockPracticeData';
import { Topic, PracticeMode } from '@/types';

interface ModeSheetProps {
  topic: Topic | null;
  visible: boolean;
  onClose: () => void;
}

function ModeSheet({ topic, visible, onClose }: ModeSheetProps) {
  const handleMode = (mode: PracticeMode) => {
    onClose();
    if (!topic) return;
    router.push({
      pathname: '/practice/[topicId]',
      params: { topicId: topic.id, mode },
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 bg-black/50"
        onPress={onClose}
        accessibilityLabel="Close mode selector"
      >
        <View className="absolute bottom-0 left-0 right-0 bg-card rounded-t-3xl px-6 pt-5 pb-10">
          <View className="w-10 h-1 bg-border rounded-full self-center mb-5" />
          <Text className="text-lg font-bold text-text mb-1" numberOfLines={2}>
            {topic?.name}
          </Text>
          <Text className="text-sm text-muted mb-6">{Strings.practice.chooseMode}</Text>

          <Pressable
            onPress={() => handleMode('foundation')}
            accessibilityLabel={Strings.practice.foundation}
            className="bg-primary/10 border border-primary/20 rounded-2xl px-4 py-4 mb-3 flex-row items-center"
          >
            <View className="bg-primary/15 rounded-xl p-2.5 mr-4">
              <Ionicons name="school-outline" size={22} color={Colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-base font-bold text-primary">
                {Strings.practice.foundation}
              </Text>
              <Text className="text-xs text-muted mt-0.5">
                {Strings.practice.foundationDesc}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.primary} />
          </Pressable>

          <Pressable
            onPress={() => handleMode('competitive')}
            accessibilityLabel={Strings.practice.competitive}
            className="bg-warning/10 border border-warning/20 rounded-2xl px-4 py-4 flex-row items-center"
          >
            <View className="bg-warning/15 rounded-xl p-2.5 mr-4">
              <Ionicons name="trophy-outline" size={22} color={Colors.warning} />
            </View>
            <View className="flex-1">
              <Text className="text-base font-bold text-warning">
                {Strings.practice.competitive}
              </Text>
              <Text className="text-xs text-muted mt-0.5">
                {Strings.practice.competitiveDesc}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.warning} />
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}

export default function TopicsScreen() {
  const { subject, chapter, subjectLabel } = useLocalSearchParams<{
    subject: string;
    chapter: string;
    subjectLabel: string;
  }>();
  const { data: apiTopics, isLoading, isError, error, refetch } = useTopicsInChapter(
    subject,
    chapter,
  );
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);

  // Fall back to mock topics when API has no data yet
  const topics = apiTopics?.length ? apiTopics : getMockTopics(chapter);
  const isUsingMock = !apiTopics?.length && topics.length > 0;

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
        <Text className="text-xs text-muted ml-9">{subjectLabel ?? subject}</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-sm text-muted">{topics.length} topics · tap to choose mode</Text>
          {isUsingMock && (
            <View className="bg-warning/10 px-2.5 py-1 rounded-full">
              <Text className="text-xs font-medium text-warning">Sample data</Text>
            </View>
          )}
        </View>

        {topics.map((topic) => (
          <Pressable
            key={topic.id}
            onPress={() => setSelectedTopic(topic)}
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
            <View className="flex-row gap-1 mr-2">
              <View className="w-1.5 h-1.5 rounded-full bg-primary/40" />
              <View className="w-1.5 h-1.5 rounded-full bg-warning/40" />
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.muted} />
          </Pressable>
        ))}
      </ScrollView>

      <ModeSheet
        topic={selectedTopic}
        visible={!!selectedTopic}
        onClose={() => setSelectedTopic(null)}
      />
    </SafeAreaView>
  );
}
