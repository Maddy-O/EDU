import React from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTopicsInChapter } from '@/hooks/usePractice';
import { useAuthStore } from '@/stores/authStore';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';

export default function TopicsScreen() {
  const { subject, chapter, subjectLabel } = useLocalSearchParams<{
    subject: string; chapter: string; subjectLabel: string;
  }>();
  const cls = useAuthStore((s) => s.user?.class);
  const { data: apiTopics, isLoading, isError, error, refetch } = useTopicsInChapter(subject, chapter);
  const topics = apiTopics ?? [];

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={Colors.primaryContainer} />
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
        <Ionicons name="alert-circle-outline" size={48} color={Colors.outlineVariant} />
        <Text style={s.errorTitle}>{Strings.common.error}</Text>
        <Text style={s.errorMsg}>{(error as Error)?.message}</Text>
        <Pressable onPress={() => refetch()} accessibilityLabel={Strings.common.retry} style={s.retryBtn}>
          <Text style={s.retryText}>{Strings.common.retry}</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      {/* Header */}
      <View style={s.header}>
        <Pressable onPress={() => router.back()} accessibilityLabel="Go back" style={s.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle} numberOfLines={1}>{chapter}</Text>
          <Text style={s.headerSub}>
            {subjectLabel ?? subject}{cls ? ` · Class ${cls}` : ''}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={s.countLabel}>
          {topics.length === 0 ? 'No topics' : `${topics.length} topics · tap to choose mode`}
        </Text>

        {topics.length === 0 ? (
          <View style={s.emptyCard}>
            <Ionicons name="folder-open-outline" size={40} color={Colors.outlineVariant} />
            <Text style={s.emptyTitle}>No topics for this chapter</Text>
            <Text style={s.emptyDesc}>The backend has no topics under "{chapter}".</Text>
          </View>
        ) : null}

        {topics.map((topic) => (
          <Pressable
            key={topic.id}
            onPress={() =>
              router.push({
                pathname: '/practice/sets',
                params: { topicId: topic.id, topicName: topic.name, chapter, subject },
              })
            }
            accessibilityLabel={topic.name}
            style={({ pressed }) => [s.topicCard, pressed && { opacity: 0.85 }]}
          >
            <View style={s.topicIcon}>
              <Ionicons name="book-outline" size={19} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.topicName}>{topic.name}</Text>
              {topic.question_count != null && (
                <Text style={s.topicSub}>{topic.question_count} {Strings.practice.questions}</Text>
              )}
            </View>
            <Ionicons name="chevron-forward" size={16} color={Colors.outlineVariant} />
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  backBtn: { marginRight: 14 },
  headerTitle: { fontSize: 16, color: Colors.text, fontFamily: 'Inter_600SemiBold', letterSpacing: -0.2 },
  headerSub: { fontSize: 11, color: Colors.muted, fontFamily: 'Inter_400Regular', marginTop: 2 },
  countLabel: { fontSize: 11, color: Colors.muted, fontFamily: 'Inter_500Medium', marginBottom: 12 },
  emptyCard: { backgroundColor: Colors.card, borderRadius: 18, padding: 32, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  emptyTitle: { fontSize: 15, color: Colors.text, fontFamily: 'Inter_600SemiBold', marginTop: 14, marginBottom: 6 },
  emptyDesc: { fontSize: 12, color: Colors.muted, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  topicCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.card, borderRadius: 16,
    paddingHorizontal: 14, paddingVertical: 14,
    marginBottom: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  topicIcon: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: `${Colors.primaryContainer}14`,
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  topicName: { fontSize: 14, color: Colors.text, fontFamily: 'Inter_600SemiBold', marginBottom: 2 },
  topicSub: { fontSize: 11, color: Colors.muted, fontFamily: 'Inter_400Regular' },
  errorTitle: { fontSize: 16, color: Colors.text, fontFamily: 'Inter_600SemiBold', marginTop: 16, marginBottom: 6 },
  errorMsg: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  retryBtn: { marginTop: 20, backgroundColor: Colors.primaryContainer, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  retryText: { color: '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 14 },
});
