import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
} from 'react-native';
import type { DimensionValue } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '@/stores/authStore';
import { useUserStats } from '@/hooks/useUserStats';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';
import type { UserStats } from '@/types';

// ─── Daily challenge subject picker ───────────────────────────────────────────

interface DailySubject {
  subject: string;
  label: string;
  accent: string;
  icon: keyof typeof Ionicons.glyphMap;
}

function getDailySubject(stats: UserStats | undefined): DailySubject {
  const math: DailySubject = { subject: 'math', label: 'Mathematics', accent: '#6366f1', icon: 'calculator-outline' };
  const science: DailySubject = { subject: 'science', label: 'Science', accent: '#F59E0B', icon: 'flask-outline' };

  if (stats?.subject_breakdown && stats.subject_breakdown.length >= 2) {
    const sorted = [...stats.subject_breakdown].sort((a, b) => a.accuracy - b.accuracy);
    return sorted[0].subject === 'science' ? science : math;
  }
  return new Date().getDay() % 2 === 0 ? math : science;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function getInitials(name: string): string {
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// ─── InitialsAvatar ───────────────────────────────────────────────────────────

function InitialsAvatar({ name, size = 44 }: { name: string; size?: number }) {
  return (
    <LinearGradient
      colors={['#6366f1', '#8b5cf6']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text
        style={{
          color: '#fff',
          fontSize: size * 0.36,
          fontFamily: 'Inter_600SemiBold',
          letterSpacing: -0.5,
        }}
      >
        {getInitials(name)}
      </Text>
    </LinearGradient>
  );
}

// ─── RankCard ─────────────────────────────────────────────────────────────────

const RANK_MILESTONE = 25;

function RankCard({ stats, cls }: { stats: UserStats | undefined; cls?: number }) {
  const isRanked = (stats?.rank ?? 0) > 0;
  const answered = stats?.total_questions_answered ?? 0;
  const progress = Math.min(answered / RANK_MILESTONE, 1);
  const fillWidth = `${Math.round(progress * 100)}%` as DimensionValue;

  return (
    <Pressable
      onPress={() => router.push('/(tabs)/leaderboard')}
      accessibilityLabel="View leaderboard"
      style={({ pressed }) => [s.rankCard, pressed && { opacity: 0.92 }]}
    >
      <LinearGradient
        colors={['rgba(99,102,241,0.30)', 'rgba(18,15,48,0.96)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={s.rankInner}
      >
        <View style={s.rankTopRow}>
          <Text style={s.rankLabel}>ALL INDIA RANK</Text>
          <Ionicons name="trophy" size={15} color="rgba(194,193,255,0.55)" />
        </View>

        <Text style={s.rankNumber}>
          {isRanked ? `#${stats!.rank.toLocaleString()}` : '—'}
        </Text>

        <View style={s.rankPillRow}>
          <View style={s.rankPill}>
            <Text style={s.rankPillText}>All India</Text>
          </View>
          {cls ? (
            <View style={s.rankPill}>
              <Text style={s.rankPillText}>Class {cls}</Text>
            </View>
          ) : null}
        </View>

        {isRanked ? (
          <Text style={s.rankSubtext}>Complete more sessions to climb higher</Text>
        ) : (
          <>
            <View style={s.xpTrack}>
              <View style={[s.xpFill, { width: fillWidth }]} />
            </View>
            <Text style={s.rankSubtext}>
              {answered > 0
                ? `${answered} / ${RANK_MILESTONE} questions — keep going`
                : 'Complete your first session to earn a rank'}
            </Text>
          </>
        )}
      </LinearGradient>
    </Pressable>
  );
}

// ─── StatCard ─────────────────────────────────────────────────────────────────

interface StatCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  value: string | number;
  label: string;
  iconColor: string;
  tint: string;
}

function StatCard({ icon, value, label, iconColor, tint }: StatCardProps) {
  return (
    <View
      style={[
        s.statCard,
        { backgroundColor: `${tint}12`, borderColor: `${tint}28` },
      ]}
    >
      <Ionicons name={icon} size={20} color={iconColor} />
      <Text style={s.statValue}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

// ─── DailyChallenge ───────────────────────────────────────────────────────────

function DailyChallenge({ stats }: { stats: UserStats | undefined }) {
  const practisedToday = (stats?.questions_today ?? 0) > 0;
  const { subject, label, accent, icon } = getDailySubject(stats);

  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: '/practice/chapters', params: { subject, label } })
      }
      accessibilityLabel={`Daily challenge: ${label}`}
      style={({ pressed }) => [s.challengeCard, pressed && { opacity: 0.88 }]}
    >
      <View style={[s.challengeAccentBar, { backgroundColor: accent }]} />
      <View style={s.challengeBody}>
        <Text style={[s.challengeEyebrow, { color: accent }]}>
          {practisedToday ? 'KEEP GOING' : "TODAY'S CHALLENGE"}
        </Text>
        <View style={s.challengeTitleRow}>
          <Ionicons name={icon} size={16} color={Colors.text} style={{ marginRight: 6 }} />
          <Text style={s.challengeSubject}>{label}</Text>
        </View>
        <Text style={s.challengeMeta}>10 questions · ~5 min</Text>
      </View>
      <View style={[s.challengeStartPill, { backgroundColor: `${accent}20`, borderColor: `${accent}40` }]}>
        <Text style={[s.challengeStartText, { color: accent }]}>Start →</Text>
      </View>
    </Pressable>
  );
}

// ─── SubjectCard ──────────────────────────────────────────────────────────────

interface SubjectCardProps {
  subject: string;
  label: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  accent: string;
}

function SubjectCard({ subject, label, subtitle, icon, accent }: SubjectCardProps) {
  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: '/practice/chapters', params: { subject, label } })
      }
      accessibilityLabel={`Practice ${label}`}
      style={({ pressed }) => [s.subjectCard, pressed && { opacity: 0.8 }]}
    >
      <View style={[s.subjectBar, { backgroundColor: accent }]} />
      <View style={s.subjectBody}>
        <Ionicons name={icon} size={20} color={accent} style={{ marginBottom: 8 }} />
        <Text style={s.subjectLabel}>{label}</Text>
        <Text style={s.subjectSub}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={15} color={Colors.outlineVariant} />
    </Pressable>
  );
}

// ─── HomeScreen ───────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const user = useAuthStore((s) => s.user);
  const { data: stats } = useUserStats();
  const firstName = user?.name?.split(' ')[0] ?? '';
  const lastSession = stats?.recent_sessions?.[0];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 96 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ─────────────────────────────────────────────────────── */}
        <View style={s.header}>
          <View style={{ flex: 1 }}>
            <Text style={s.greetSmall}>{greeting()}</Text>
            <Text style={s.greetLarge}>{firstName}</Text>
          </View>
          <Pressable
            onPress={() => Alert.alert('Notifications', 'Coming soon.')}
            accessibilityLabel="Notifications"
            style={s.notifBtn}
          >
            <Ionicons name="notifications-outline" size={18} color={Colors.muted} />
          </Pressable>
          <View style={{ marginLeft: 10 }}>
            <InitialsAvatar name={user?.name ?? '?'} size={42} />
          </View>
        </View>

        {/* ── Rank hero ──────────────────────────────────────────────────── */}
        <RankCard stats={stats} cls={user?.class} />

        {/* ── Stats row ──────────────────────────────────────────────────── */}
        <View style={s.statsRow}>
          <StatCard
            icon="flame"
            value={stats?.streak ?? 0}
            label="Day Streak"
            iconColor="#F59E0B"
            tint="#F59E0B"
          />
          <StatCard
            icon="checkmark-circle"
            value={stats?.questions_today ?? 0}
            label="Today"
            iconColor="#10B981"
            tint="#10B981"
          />
          <StatCard
            icon="analytics"
            value={
              (stats?.accuracy_overall ?? 0) > 0
                ? `${Math.round(stats!.accuracy_overall)}%`
                : '—'
            }
            label="Accuracy"
            iconColor={Colors.primary}
            tint="#6366f1"
          />
        </View>

        {/* ── Daily Challenge ────────────────────────────────────────────── */}
        <DailyChallenge stats={stats} />

        {/* ── Practice CTA ───────────────────────────────────────────────── */}
        <Pressable
          onPress={() => router.push('/(tabs)/practice')}
          accessibilityLabel={Strings.home.practiceNow}
          style={({ pressed }) => [s.ctaWrap, pressed && { opacity: 0.88 }]}
        >
          <LinearGradient
            colors={[Colors.primaryContainer, '#7c3aed']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={s.ctaGradient}
          >
            <View style={{ flex: 1 }}>
              <Text style={s.ctaTitle}>{Strings.home.practiceNow}</Text>
              <Text style={s.ctaSub}>Pick a topic · Earn your rank</Text>
            </View>
            <View style={s.ctaArrow}>
              <Ionicons name="arrow-forward" size={17} color={Colors.primaryContainer} />
            </View>
          </LinearGradient>
        </Pressable>

        {/* ── Mock test ──────────────────────────────────────────────────── */}
        <Pressable
          onPress={() => router.push('/(tabs)/mock')}
          accessibilityLabel={Strings.mock.cta}
          style={({ pressed }) => [s.mockCard, pressed && { opacity: 0.8 }]}
        >
          <View style={s.mockIconWrap}>
            <Ionicons
              name="document-text-outline"
              size={19}
              color={Colors.primaryContainer}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.mockTitle}>{Strings.mock.cta}</Text>
            <Text style={s.mockSub}>Board &amp; competitive papers</Text>
          </View>
          <Ionicons name="chevron-forward" size={15} color={Colors.outlineVariant} />
        </Pressable>

        {/* ── Quick Practice ─────────────────────────────────────────────── */}
        <Text style={s.sectionHead}>Quick Practice</Text>
        <SubjectCard
          subject="math"
          label="Mathematics"
          subtitle="Algebra, Geometry & more"
          icon="calculator-outline"
          accent={Colors.primaryContainer}
        />
        <SubjectCard
          subject="science"
          label="Science"
          subtitle="Physics, Chemistry & Biology"
          icon="flask-outline"
          accent="#F59E0B"
        />

        {/* ── Last session ───────────────────────────────────────────────── */}
        {lastSession && (
          <>
            <Text style={s.sectionHead}>Last Session</Text>
            <Pressable
              onPress={() => router.push('/(tabs)/progress')}
              accessibilityLabel="View progress"
              style={({ pressed }) => [s.recentCard, pressed && { opacity: 0.8 }]}
            >
              <View style={{ flex: 1 }}>
                <Text style={s.recentTopic} numberOfLines={1}>
                  {lastSession.topic_name}
                </Text>
                <Text style={s.recentMeta}>
                  {lastSession.score}/{lastSession.total} correct ·{' '}
                  {Math.round(lastSession.accuracy)}% ·{' '}
                  {lastSession.mode}
                </Text>
              </View>
              <View
                style={[
                  s.recentBadge,
                  {
                    backgroundColor:
                      lastSession.accuracy >= 60 ? '#10B98118' : '#F9730818',
                  },
                ]}
              >
                <Text
                  style={[
                    s.recentBadgeText,
                    { color: lastSession.accuracy >= 60 ? '#10B981' : '#F97316' },
                  ]}
                >
                  {Math.round(lastSession.accuracy)}%
                </Text>
              </View>
            </Pressable>
          </>
        )}

        {/* ── Free plan nudge ────────────────────────────────────────────── */}
        {user?.plan === 'free' && (
          <View style={s.upgradeBanner}>
            <Ionicons name="star" size={15} color="#F59E0B" />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={s.upgradeTitle}>Unlock Pro</Text>
              <Text style={s.upgradeSub}>Competitive mode &amp; full rankings</Text>
            </View>
            <View style={s.upgradePill}>
              <Text style={s.upgradePillText}>Upgrade</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 20,
  },
  greetSmall: {
    fontSize: 12,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
    marginBottom: 1,
  },
  greetLarge: {
    fontSize: 22,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.5,
  },
  notifBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surfaceContainerHigh,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  rankCard: {
    borderRadius: 22,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(99,102,241,0.38)',
    overflow: 'hidden',
  },
  rankInner: { padding: 22 },
  rankTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  rankLabel: {
    fontSize: 10,
    color: 'rgba(194,193,255,0.55)',
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 1.6,
  },
  rankNumber: {
    fontSize: 44,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -2,
    lineHeight: 50,
  },
  rankPillRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    marginBottom: 16,
  },
  rankPill: {
    backgroundColor: 'rgba(99,102,241,0.15)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(99,102,241,0.28)',
  },
  rankPillText: {
    fontSize: 11,
    color: Colors.primary,
    fontFamily: 'Inter_500Medium',
  },
  xpTrack: {
    height: 5,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 8,
  },
  xpFill: {
    height: 5,
    borderRadius: 999,
    backgroundColor: Colors.primaryContainer,
  },
  rankSubtext: {
    fontSize: 12,
    color: 'rgba(194,193,255,0.48)',
    fontFamily: 'Inter_400Regular',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 10,
    alignItems: 'center',
    borderWidth: 1,
  },
  statValue: {
    fontSize: 22,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    marginTop: 7,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 11,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
    marginTop: 3,
  },
  challengeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    overflow: 'hidden',
    paddingVertical: 16,
    paddingRight: 14,
    paddingLeft: 0,
  },
  challengeAccentBar: {
    width: 4,
    alignSelf: 'stretch',
    borderRadius: 2,
    marginRight: 14,
  },
  challengeBody: { flex: 1 },
  challengeEyebrow: {
    fontSize: 9,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 1.6,
    marginBottom: 4,
  },
  challengeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  challengeSubject: {
    fontSize: 15,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.2,
  },
  challengeMeta: {
    fontSize: 11,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
  },
  challengeStartPill: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
    marginLeft: 10,
  },
  challengeStartText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  ctaWrap: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 12,
  },
  ctaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 22,
  },
  ctaTitle: {
    fontSize: 16,
    color: '#fff',
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  ctaSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.6)',
    fontFamily: 'Inter_400Regular',
  },
  ctaArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mockCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 16,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  mockIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: `${Colors.primaryContainer}18`,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  mockTitle: {
    fontSize: 14,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 2,
  },
  mockSub: {
    fontSize: 12,
    color: Colors.muted,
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
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 18,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    overflow: 'hidden',
    paddingVertical: 18,
    paddingRight: 16,
    paddingLeft: 0,
  },
  subjectBar: {
    width: 4,
    alignSelf: 'stretch',
    borderRadius: 2,
    marginRight: 16,
  },
  subjectBody: { flex: 1 },
  subjectLabel: {
    fontSize: 14,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 2,
  },
  subjectSub: {
    fontSize: 12,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
  },
  recentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    marginBottom: 16,
  },
  recentTopic: {
    fontSize: 13,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 3,
  },
  recentMeta: {
    fontSize: 11,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
  },
  recentBadge: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginLeft: 12,
  },
  recentBadgeText: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  upgradeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245,158,11,0.07)',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(245,158,11,0.2)',
  },
  upgradeTitle: {
    fontSize: 13,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 2,
  },
  upgradeSub: {
    fontSize: 11,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
  },
  upgradePill: {
    backgroundColor: Colors.primaryContainer,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  upgradePillText: {
    fontSize: 12,
    color: '#fff',
    fontFamily: 'Inter_600SemiBold',
  },
});
