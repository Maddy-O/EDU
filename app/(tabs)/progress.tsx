import React from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Pressable,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useUserStats } from '@/hooks/useUserStats';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';
import { UserStatsRecentSession, UserStatsSubject } from '@/types';

interface StatCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  value: string;
  label: string;
}

function StatCard({ icon, iconColor, value, label }: StatCardProps) {
  return (
    <View className="flex-1 bg-card rounded-2xl p-4 items-center border border-border">
      <Ionicons name={icon} size={26} color={iconColor} />
      <Text className="text-2xl font-bold text-text mt-1">{value}</Text>
      <Text className="text-xs text-muted mt-0.5 text-center">{label}</Text>
    </View>
  );
}

interface SubjectBarProps {
  label: string;
  color: string;
  bg: string;
  icon: keyof typeof Ionicons.glyphMap;
  data: UserStatsSubject | undefined;
}

function SubjectBar({ label, color, bg, icon, data }: SubjectBarProps) {
  const answered = data?.answered ?? 0;
  const correct = data?.correct ?? 0;
  const accuracy = data?.accuracy ?? 0;
  return (
    <View className="bg-card border border-border rounded-2xl p-4 mb-3">
      <View className="flex-row items-center mb-3">
        <View className="rounded-xl p-2 mr-3" style={{ backgroundColor: bg }}>
          <Ionicons name={icon} size={18} color={color} />
        </View>
        <Text className="text-base font-semibold text-text flex-1">{label}</Text>
        <Text className="text-sm font-bold" style={{ color }}>
          {correct} / {answered}
        </Text>
      </View>
      <View className="h-2 bg-border rounded-full overflow-hidden">
        <View
          className="h-full rounded-full"
          style={{ width: `${accuracy}%`, backgroundColor: color }}
        />
      </View>
      <Text className="text-xs text-muted mt-1.5">
        {accuracy}% accuracy
        {answered === 0 ? ' · start practising' : null}
      </Text>
    </View>
  );
}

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
  const mo = Math.floor(d / 30);
  return `${mo}mo ago`;
}

function SessionRow({ session }: { session: UserStatsRecentSession }) {
  const pct = session.accuracy;
  const tint =
    pct >= 80 ? Colors.success : pct >= 50 ? Colors.primary : Colors.warning;
  const subjectIcon: keyof typeof Ionicons.glyphMap =
    session.subject === 'science' ? 'flask-outline' : 'calculator-outline';
  return (
    <View className="bg-card border border-border rounded-2xl p-4 mb-3 flex-row items-center">
      <View
        className="w-10 h-10 rounded-xl items-center justify-center mr-3"
        style={{ backgroundColor: `${tint}1A` }}
      >
        <Ionicons name={subjectIcon} size={20} color={tint} />
      </View>
      <View className="flex-1">
        <Text className="text-sm font-semibold text-text" numberOfLines={1}>
          {session.topic_name}
        </Text>
        <View className="flex-row items-center mt-0.5 gap-2">
          <Text className="text-xs text-muted capitalize">{session.mode}</Text>
          <View className="w-1 h-1 rounded-full bg-muted/40" />
          <Text className="text-xs text-muted">
            {formatRelative(session.completed_at)}
          </Text>
        </View>
      </View>
      <View className="items-end">
        <Text className="text-sm font-bold text-text">
          {session.score} / {session.total}
        </Text>
        <Text
          className="text-xs font-semibold mt-0.5"
          style={{ color: tint }}
        >
          {pct}%
        </Text>
      </View>
    </View>
  );
}

export default function ProgressScreen() {
  const { data: stats, isLoading, isError, error, refetch, isRefetching } =
    useUserStats();

  if (isLoading && !stats) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text className="text-sm text-muted mt-3">Loading your stats…</Text>
      </SafeAreaView>
    );
  }

  if (isError && !stats) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center px-8">
        <Ionicons name="alert-circle-outline" size={48} color={Colors.muted} />
        <Text className="text-base font-semibold text-text mt-4 mb-2">
          {Strings.common.error}
        </Text>
        <Text className="text-sm text-muted text-center">
          {(error as Error)?.message}
        </Text>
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

  const math = stats?.subject_breakdown.find((b) => b.subject === 'math');
  const science = stats?.subject_breakdown.find((b) => b.subject === 'science');
  const recent = stats?.recent_sessions ?? [];

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={Colors.primary}
          />
        }
      >
        {/* Header */}
        <View className="mt-4 mb-6">
          <Text className="text-2xl font-bold text-text">
            {Strings.progress.title}
          </Text>
          <Text className="text-sm text-muted mt-1">
            {Strings.progress.subtitle}
          </Text>
        </View>

        {/* Top stat row */}
        <View className="flex-row gap-3 mb-3">
          <StatCard
            icon="flame"
            iconColor={Colors.warning}
            value={String(stats?.streak ?? 0)}
            label={Strings.progress.streak}
          />
          <StatCard
            icon="checkmark-circle"
            iconColor={Colors.success}
            value={String(stats?.total_questions_answered ?? 0)}
            label={Strings.progress.totalQuestions}
          />
          <StatCard
            icon="bar-chart"
            iconColor={Colors.primary}
            value={`${stats?.accuracy_overall ?? 0}%`}
            label={Strings.progress.accuracy}
          />
        </View>

        {/* Secondary stat row */}
        <View className="flex-row gap-3 mb-6">
          <StatCard
            icon="trophy-outline"
            iconColor={Colors.primary}
            value={stats?.rank ? `#${stats.rank}` : '—'}
            label={Strings.progress.rank}
          />
          <StatCard
            icon="today-outline"
            iconColor={Colors.success}
            value={String(stats?.questions_today ?? 0)}
            label={Strings.progress.questionsToday}
          />
          <StatCard
            icon="library-outline"
            iconColor={Colors.warning}
            value={String(stats?.topics_completed ?? 0)}
            label={Strings.progress.topicsCompleted}
          />
        </View>

        {/* Subject breakdown */}
        <Text className="text-base font-bold text-text mb-3">
          {Strings.progress.subjectBreakdown}
        </Text>
        <SubjectBar
          label="Mathematics"
          color={Colors.primary}
          bg="#4F46E515"
          icon="calculator-outline"
          data={math}
        />
        <SubjectBar
          label="Science"
          color={Colors.warning}
          bg="#F59E0B15"
          icon="flask-outline"
          data={science}
        />

        {/* Recent sessions */}
        <Text className="text-base font-bold text-text mt-2 mb-3">
          {Strings.progress.recentSessions}
        </Text>
        {recent.length === 0 ? (
          <View className="bg-card border border-border rounded-2xl p-8 items-center">
            <Ionicons name="document-text-outline" size={44} color={Colors.muted} />
            <Text className="text-base font-semibold text-text mt-3">
              {Strings.progress.noSessions}
            </Text>
            <Text className="text-sm text-muted mt-1 text-center">
              {Strings.progress.noSessionsDesc}
            </Text>
            <Pressable
              onPress={() => router.push('/(tabs)/practice')}
              accessibilityLabel={Strings.home.practiceNow}
              className="mt-5 bg-primary px-6 py-3 rounded-2xl"
            >
              <Text className="text-white font-semibold">
                {Strings.home.practiceNow}
              </Text>
            </Pressable>
          </View>
        ) : (
          recent.map((s) => <SessionRow key={s.id} session={s} />)
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
