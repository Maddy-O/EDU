import React from 'react';
import { Platform, View, Text, Pressable, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useChapters } from '@/hooks/usePractice';
import { useAuthStore } from '@/stores/authStore';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';

export default function ChaptersScreen() {
  const { subject, label } = useLocalSearchParams<{ subject: string; label: string }>();
  const cls = useAuthStore((s) => s.user?.class);
  const { data: apiChapters, isLoading, isError, error, refetch } = useChapters(subject);

  const isScience = subject === 'science';
  const accent = isScience ? '#F59E0B' : Colors.primaryContainer;
  const icon: keyof typeof Ionicons.glyphMap = isScience ? 'flask-outline' : 'calculator-outline';
  const chapters = apiChapters ?? [];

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
        <View style={[s.subjectIcon, { backgroundColor: `${accent}18` }]}>
          <Ionicons name={icon} size={18} color={accent} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle}>{label ?? subject}</Text>
          <Text style={s.headerSub}>{cls ? `CBSE Class ${cls}` : 'CBSE'}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={s.countLabel}>{chapters.length} chapters</Text>

        {chapters.length === 0 ? (
          <View style={s.emptyCard}>
            <Ionicons name="phone-portrait-outline" size={40} color={Colors.outlineVariant} />
            <Text style={s.emptyTitle}>
              {Platform.OS === 'web' ? 'Open on mobile' : 'No chapters yet'}
            </Text>
            <Text style={s.emptyDesc}>
              {Platform.OS === 'web'
                ? 'Practice questions are loaded from the on-device database. Open the app on your phone or Android emulator to practise.'
                : `No chapters found for ${label ?? subject}.`}
            </Text>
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
            style={({ pressed }) => [s.chapterCard, pressed && { opacity: 0.85 }]}
          >
            <View style={[s.chapterNum, { backgroundColor: `${accent}18` }]}>
              <Text style={[s.chapterNumText, { color: accent }]}>{idx + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.chapterName}>{chapter.name}</Text>
              {chapter.topic_count != null && (
                <Text style={s.chapterSub}>{chapter.topic_count} topics</Text>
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
  backBtn: { marginRight: 12 },
  subjectIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  headerTitle: { fontSize: 16, color: Colors.text, fontFamily: 'Inter_600SemiBold', letterSpacing: -0.2 },
  headerSub: { fontSize: 11, color: Colors.muted, fontFamily: 'Inter_400Regular', marginTop: 1 },
  countLabel: { fontSize: 11, color: Colors.muted, fontFamily: 'Inter_500Medium', marginBottom: 12 },
  emptyCard: { backgroundColor: Colors.card, borderRadius: 18, padding: 32, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  emptyTitle: { fontSize: 15, color: Colors.text, fontFamily: 'Inter_600SemiBold', marginTop: 14, marginBottom: 6 },
  emptyDesc: { fontSize: 12, color: Colors.muted, fontFamily: 'Inter_400Regular', textAlign: 'center', lineHeight: 18 },
  chapterCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.card, borderRadius: 16,
    paddingHorizontal: 14, paddingVertical: 14,
    marginBottom: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  chapterNum: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  chapterNumText: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  chapterName: { fontSize: 14, color: Colors.text, fontFamily: 'Inter_600SemiBold', marginBottom: 2 },
  chapterSub: { fontSize: 11, color: Colors.muted, fontFamily: 'Inter_400Regular' },
  errorTitle: { fontSize: 16, color: Colors.text, fontFamily: 'Inter_600SemiBold', marginTop: 16, marginBottom: 6 },
  errorMsg: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  retryBtn: { marginTop: 20, backgroundColor: Colors.primaryContainer, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  retryText: { color: '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 14 },
});
