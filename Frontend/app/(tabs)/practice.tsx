import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '@/stores/authStore';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';

interface Subject {
  key: string;
  label: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  accent: string;
}

const SUBJECTS: Subject[] = [
  {
    key: 'math',
    label: 'Mathematics',
    description: 'Algebra, Geometry, Statistics & more',
    icon: 'calculator-outline',
    accent: Colors.primaryContainer,
  },
  {
    key: 'science',
    label: 'Science',
    description: 'Physics, Chemistry & Biology',
    icon: 'flask-outline',
    accent: '#F59E0B',
  },
];

function SubjectCard({ subject }: { subject: Subject }) {
  const { key, label, description, icon, accent } = subject;
  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: '/practice/chapters', params: { subject: key, label } })
      }
      accessibilityLabel={label}
      style={({ pressed }) => [s.subjectCard, pressed && { opacity: 0.88 }]}
    >
      <View style={[s.subjectBar, { backgroundColor: accent }]} />
      <View style={s.subjectMain}>
        <View style={[s.subjectIconWrap, { backgroundColor: `${accent}18` }]}>
          <Ionicons name={icon} size={26} color={accent} />
        </View>
        <View style={s.subjectText}>
          <Text style={s.subjectLabel}>{label}</Text>
          <Text style={s.subjectDesc}>{description}</Text>
          <View style={s.pillRow}>
            <View style={s.pillFoundation}>
              <Ionicons name="school-outline" size={10} color={Colors.primaryContainer} />
              <Text style={s.pillFoundationText}>{Strings.practice.foundation}</Text>
            </View>
            <View style={s.pillCompetitive}>
              <Ionicons name="trophy-outline" size={10} color="#F59E0B" />
              <Text style={s.pillCompetitiveText}>{Strings.practice.competitive}</Text>
            </View>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={16} color={Colors.outlineVariant} />
      </View>
    </Pressable>
  );
}

export default function PracticeScreen() {
  const cls = useAuthStore((s) => s.user?.class);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 96 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ──────────────────────────────────────────────────────── */}
        <View style={s.header}>
          <Text style={s.title}>{Strings.practice.title}</Text>
          <Text style={s.subtitle}>
            {cls ? `CBSE Class ${cls} · ` : ''}Choose a subject to start
          </Text>
        </View>

        {/* ── Mock test CTA ───────────────────────────────────────────────── */}
        <Pressable
          onPress={() => router.push('/(tabs)/mock')}
          accessibilityLabel={Strings.mock.cta}
          style={({ pressed }) => [s.mockWrap, pressed && { opacity: 0.88 }]}
        >
          <LinearGradient
            colors={[Colors.primaryContainer, '#7c3aed']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={s.mockGradient}
          >
            <View style={s.mockIconWrap}>
              <Ionicons name="document-text-outline" size={22} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.mockTitle}>{Strings.mock.cta}</Text>
              <Text style={s.mockSub}>{Strings.mock.ctaSub}</Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color="rgba(255,255,255,0.7)" />
          </LinearGradient>
        </Pressable>

        {/* ── Subjects ────────────────────────────────────────────────────── */}
        <Text style={s.sectionHead}>Subjects</Text>
        {SUBJECTS.map((subject) => (
          <SubjectCard key={subject.key} subject={subject} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  header: {
    marginTop: 16,
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.7,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
  },
  mockWrap: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 28,
  },
  mockGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  mockIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  mockTitle: {
    fontSize: 15,
    color: '#fff',
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 3,
    letterSpacing: -0.2,
  },
  mockSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.65)',
    fontFamily: 'Inter_400Regular',
  },
  sectionHead: {
    fontSize: 11,
    color: Colors.muted,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  subjectCard: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    overflow: 'hidden',
  },
  subjectBar: {
    width: 4,
    alignSelf: 'stretch',
    borderRadius: 2,
  },
  subjectMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingLeft: 16,
    paddingRight: 14,
  },
  subjectIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  subjectText: { flex: 1 },
  subjectLabel: {
    fontSize: 16,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.3,
    marginBottom: 3,
  },
  subjectDesc: {
    fontSize: 12,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
    marginBottom: 10,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pillFoundation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: `${Colors.primaryContainer}18`,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  pillFoundationText: {
    fontSize: 10,
    color: Colors.primaryContainer,
    fontFamily: 'Inter_600SemiBold',
  },
  pillCompetitive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(245,158,11,0.12)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  pillCompetitiveText: {
    fontSize: 10,
    color: '#F59E0B',
    fontFamily: 'Inter_600SemiBold',
  },
});
