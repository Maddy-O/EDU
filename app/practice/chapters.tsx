import React from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useChapters } from '@/hooks/usePractice';
import { getLastRawPayload } from '@/services/practice';
import { useAuthStore } from '@/stores/authStore';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';

export default function ChaptersScreen() {
  const { subject, label } = useLocalSearchParams<{ subject: string; label: string }>();
  const cls = useAuthStore((s) => s.user?.class);
  const { data: apiChapters, isLoading, isError, error, refetch } = useChapters(subject);

  const isScience = subject === 'science';
  const subjectColor = isScience ? Colors.warning : Colors.primary;
  const subjectBg = isScience ? '#F59E0B15' : '#0C8F5F15';
  const subjectIcon = isScience ? 'flask-outline' : 'calculator-outline';

  const chapters = apiChapters ?? [];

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
          <Text className="text-xs text-muted">{cls ? `CBSE Class ${cls}` : 'CBSE'}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-sm text-muted">{chapters.length} chapters</Text>
        </View>

        {chapters.length === 0 ? (
          <View className="bg-card border border-border rounded-2xl p-8 items-center">
            <Ionicons name="library-outline" size={40} color={Colors.muted} />
            <Text className="text-base font-semibold text-text mt-3">No chapters yet</Text>
            <Text className="text-sm text-muted mt-1 text-center">
              The backend returned no chapters for {label ?? subject}.
            </Text>
            <View className="bg-bg border border-border rounded-xl p-3 mt-4 w-full">
              <Text className="text-[10px] font-semibold text-muted uppercase tracking-wide mb-1">
                Raw API response
              </Text>
              <Text className="text-xs font-mono text-text" selectable>
                {JSON.stringify(getLastRawPayload(`chapters:${subject}:${cls ?? 'any'}`), null, 2) ?? '(no response captured)'}
              </Text>
            </View>
          </View>
        ) : null}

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
