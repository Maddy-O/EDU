import React from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Pressable,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useUserStats } from '@/hooks/useUserStats';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';
import { UserStatsRecentSession, UserStatsSubject } from '@/types';

// ─── StatCard ─────────────────────────────────────────────────────────────────

interface StatCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  tint: string;
  value: string;
  label: string;
}

function StatCard({ icon, iconColor, tint, value, label }: StatCardProps) {
  return (
    <View style={[s.statCard, { backgroundColor: `${tint}12`, borderColor: `${tint}28` }]}>
      <Ionicons name={icon} size={20} color={iconColor} />
      <Text style={s.statValue}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

// ─── SubjectBar ───────────────────────────────────────────────────────────────

interface SubjectBarProps {
  label: string;
  accent: string;
  icon: keyof typeof Ionicons.glyphMap;
  data: UserStatsSubject | undefined;
}

function SubjectBar({ label, accent, icon, data }: SubjectBarProps) {
  const answered = data?.answered ?? 0;
  const correct = data?.correct ?? 0;
  const accuracy = data?.accuracy ?? 0;
  return (
    <View style={s.barCard}>
      <View style={s.barHeader}>
        <View style={[s.barIconWrap, { backgroundColor: `${accent}18` }]}>
          <Ionicons name={icon} size={17} color={accent} />
        </View>
        <Text style={s.barLabel}>{label}</Text>
        <Text style={[s.barScore, { color: accent }]}>
          {correct} / {answered}
        </Text>
      </View>
      <View style={s.barTrack}>
        <View style={[s.barFill, { width: `${accuracy}%` as any, backgroundColor: accent }]} />
      </View>
      <Text style={s.barMeta}>
        {accuracy}% accuracy{answered === 0 ? ' · start practising' : ''}
      </Text>
    </View>
  );
}

// ─── SessionRow ───────────────────────────────────────────────────────────────

function formatRelative(iso: string): string {
  if (!iso) return '';
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const diffMs = Date.now() - then;
  if (diffMs < 0) return 'just now';
  const s = Math.floor(diffMs / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  const w = Math.floor(d / 7);
  if (w < 5) return `${w}w ago`;
  return `${Math.floor(d / 30)}mo ago`;
}

function SessionRow({ session }: { session: UserStatsRecentSession }) {
  const pct = session.accuracy;
  const tint = pct >= 80 ? Colors.success : pct >= 50 ? Colors.primary : Colors.warning;
  const subjectIcon: keyof typeof Ionicons.glyphMap =
    session.subject === 'science' ? 'flask-outline' : 'calculator-outline';

  return (
    <View style={s.sessionCard}>
      <View style={[s.sessionIconWrap, { backgroundColor: `${tint}18` }]}>
        <Ionicons name={subjectIcon} size={19} color={tint} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={s.sessionTopic} numberOfLines={1}>
          {session.topic_name}
        </Text>
        <Text style={s.sessionMeta}>
          {session.mode} · {formatRelative(session.completed_at)}
        </Text>
      </View>
      <View style={s.sessionScore}>
        <Text style={s.sessionScoreMain}>
          {session.score}/{session.total}
        </Text>
        <Text style={[s.sessionPct, { color: tint }]}>{pct}%</Text>
      </View>
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function ProgressScreen() {
  const { data: stats, isLoading, isError, error, refetch, isRefetching } = useUserStats();

  if (isLoading && !stats) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={Colors.primaryContainer} />
        <Text style={s.loadingText}>Loading your stats…</Text>
      </SafeAreaView>
    );
  }

  if (isError && !stats) {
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

  const math = stats?.subject_breakdown.find((b) => b.subject === 'math');
  const science = stats?.subject_breakdown.find((b) => b.subject === 'science');
  const recent = stats?.recent_sessions ?? [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 96 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={Colors.primaryContainer}
          />
        }
      >
        {/* ── Header ──────────────────────────────────────────────────────── */}
        <View style={s.header}>
          <Text style={s.title}>{Strings.progress.title}</Text>
          <Text style={s.subtitle}>{Strings.progress.subtitle}</Text>
        </View>

        {/* ── Stats grid ──────────────────────────────────────────────────── */}
        <View style={s.statsRow}>
          <StatCard icon="flame" iconColor="#F59E0B" tint="#F59E0B" value={String(stats?.streak ?? 0)} label={Strings.progress.streak} />
          <StatCard icon="checkmark-circle" iconColor={Colors.success} tint={Colors.success} value={String(stats?.total_questions_answered ?? 0)} label={Strings.progress.totalQuestions} />
          <StatCard icon="analytics" iconColor={Colors.primary} tint="#6366f1" value={`${stats?.accuracy_overall ?? 0}%`} label={Strings.progress.accuracy} />
        </View>
        <View style={[s.statsRow, { marginBottom: 24 }]}>
          <StatCard icon="trophy" iconColor={Colors.primary} tint="#6366f1" value={stats?.rank ? `#${stats.rank}` : '—'} label={Strings.progress.rank} />
          <StatCard icon="today-outline" iconColor={Colors.success} tint={Colors.success} value={String(stats?.questions_today ?? 0)} label={Strings.progress.questionsToday} />
          <StatCard icon="library-outline" iconColor="#F59E0B" tint="#F59E0B" value={String(stats?.topics_completed ?? 0)} label={Strings.progress.topicsCompleted} />
        </View>

        {/* ── Subject breakdown ───────────────────────────────────────────── */}
        <Text style={s.sectionHead}>{Strings.progress.subjectBreakdown}</Text>
        <SubjectBar label="Mathematics" accent={Colors.primaryContainer} icon="calculator-outline" data={math} />
        <SubjectBar label="Science" accent="#F59E0B" icon="flask-outline" data={science} />

        {/* ── Recent sessions ─────────────────────────────────────────────── */}
        <Text style={[s.sectionHead, { marginTop: 20 }]}>{Strings.progress.recentSessions}</Text>
        {recent.length === 0 ? (
          <View style={s.emptyCard}>
            <Ionicons name="document-text-outline" size={40} color={Colors.outlineVariant} />
            <Text style={s.emptyTitle}>{Strings.progress.noSessions}</Text>
            <Text style={s.emptyDesc}>{Strings.progress.noSessionsDesc}</Text>
            <Pressable
              onPress={() => router.push('/(tabs)/practice')}
              accessibilityLabel={Strings.home.practiceNow}
              style={s.emptyBtn}
            >
              <Text style={s.emptyBtnText}>{Strings.home.practiceNow}</Text>
            </Pressable>
          </View>
        ) : (
          recent.map((session) => <SessionRow key={session.id} session={session} />)
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  header: { marginTop: 16, marginBottom: 20 },
  title: {
    fontSize: 26,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.7,
    marginBottom: 4,
  },
  subtitle: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_400Regular' },
  loadingText: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_400Regular', marginTop: 12 },
  errorTitle: { fontSize: 16, color: Colors.text, fontFamily: 'Inter_600SemiBold', marginTop: 16, marginBottom: 6 },
  errorMsg: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  retryBtn: { marginTop: 20, backgroundColor: Colors.primaryContainer, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  retryText: { color: '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
  },
  statValue: {
    fontSize: 20,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    marginTop: 6,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 10,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
    marginTop: 3,
    textAlign: 'center',
  },
  sectionHead: {
    fontSize: 11,
    color: Colors.muted,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  barCard: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  barHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  barIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  barLabel: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
  },
  barScore: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  barTrack: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 8,
  },
  barFill: {
    height: 6,
    borderRadius: 999,
  },
  barMeta: {
    fontSize: 11,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
  },
  sessionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  sessionIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  sessionTopic: {
    fontSize: 13,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 3,
  },
  sessionMeta: {
    fontSize: 11,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
    textTransform: 'capitalize',
  },
  sessionScore: { alignItems: 'flex-end' },
  sessionScoreMain: {
    fontSize: 13,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 2,
  },
  sessionPct: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  emptyCard: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  emptyTitle: {
    fontSize: 15,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    marginTop: 14,
    marginBottom: 6,
  },
  emptyDesc: {
    fontSize: 12,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginBottom: 20,
  },
  emptyBtn: {
    backgroundColor: Colors.primaryContainer,
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  emptyBtnText: {
    color: '#fff',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },
});
