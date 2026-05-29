import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';
import { PracticeMode } from '@/types';

function formatDuration(totalSeconds: number) {
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const m = Math.floor(totalSeconds / 60);
  const sec = totalSeconds % 60;
  if (m < 60) return sec === 0 ? `${m}m` : `${m}m ${sec}s`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return rm === 0 ? `${h}h` : `${h}h ${rm}m`;
}

interface StatPillProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  tint: string;
}

function StatPill({ icon, label, value, tint }: StatPillProps) {
  return (
    <View style={[s.statPill, { backgroundColor: `${tint}0F`, borderColor: `${tint}33` }]}>
      <Ionicons name={icon} size={20} color={tint} />
      <Text style={s.statValue}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

const UNLOCK_PCT = 80;

export default function ResultsScreen() {
  const { score, total, mode, topicId, seconds, setIndex, setUnlocked } =
    useLocalSearchParams<{
      score: string; total: string; mode: PracticeMode; topicId: string;
      seconds?: string; setIndex?: string; setUnlocked?: string;
    }>();

  const sc = Number(score);
  const tot = Number(total);
  const sec = Number(seconds ?? 0);
  const pct = tot > 0 ? Math.round((sc / tot) * 100) : 0;
  const avgSec = tot > 0 ? Math.round(sec / tot) : 0;
  const wrong = Math.max(0, tot - sc);
  const setIdx = setIndex ? Number(setIndex) : null;
  const inSetMode = setIdx != null;
  const passedSet = inSetMode && setUnlocked === '1';
  const failedSet = inSetMode && setUnlocked === '0';

  const grade = pct >= 80 ? 'Excellent!' : pct >= 60 ? 'Good job!' : pct >= 40 ? 'Keep going!' : 'Needs work';
  const gradeColor = pct >= 80 ? Colors.success : pct >= 60 ? Colors.primary : pct >= 40 ? Colors.warning : Colors.error;
  const gradeIcon: keyof typeof Ionicons.glyphMap = pct >= 80 ? 'trophy' : pct >= 60 ? 'star' : pct >= 40 ? 'trending-up' : 'refresh';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, flexGrow: 1, justifyContent: 'center' }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero card */}
        <View style={s.heroCard}>
          <View style={[s.gradeIcon, { backgroundColor: `${gradeColor}18` }]}>
            <Ionicons name={gradeIcon} size={40} color={gradeColor} />
          </View>

          <Text style={s.resultTitle}>{Strings.practice.results}</Text>
          <Text style={[s.grade, { color: gradeColor }]}>{grade}</Text>

          <View style={s.scoreWrap}>
            <Text style={s.scorePct}>{pct}<Text style={s.scorePctSuffix}>%</Text></Text>
            <Text style={s.scoreDetail}>{sc} / {tot} {Strings.practice.questions} correct</Text>
          </View>

          <View style={[s.modePill, { backgroundColor: `${Colors.primaryContainer}14`, borderColor: `${Colors.primaryContainer}28` }]}>
            <Text style={s.modePillText}>
              {setIdx ? `Set ${setIdx} · ${mode}` : `${mode} mode`}
            </Text>
          </View>

          {/* Set result banner */}
          {passedSet && (
            <View style={[s.setBanner, { backgroundColor: `${Colors.success}12`, borderColor: `${Colors.success}50` }]}>
              <Ionicons name="lock-open" size={18} color={Colors.success} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[s.setBannerTitle, { color: Colors.success }]}>
                  Set {setIdx} cleared · Set {(setIdx ?? 0) + 1} unlocked
                </Text>
                <Text style={s.setBannerDesc}>You scored {pct}% (≥{UNLOCK_PCT}%). Keep the streak going.</Text>
              </View>
            </View>
          )}
          {failedSet && (
            <View style={[s.setBanner, { backgroundColor: `${Colors.warning}12`, borderColor: `${Colors.warning}50` }]}>
              <Ionicons name="lock-closed" size={18} color={Colors.warning} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[s.setBannerTitle, { color: Colors.warning }]}>Set {setIdx} not cleared</Text>
                <Text style={s.setBannerDesc}>You scored {pct}%. You need {UNLOCK_PCT}% to unlock the next set — try again.</Text>
              </View>
            </View>
          )}

          {/* Stat pills */}
          <View style={s.statsRow}>
            <StatPill icon="checkmark-circle" label="Correct" value={String(sc)} tint={Colors.success} />
            <StatPill icon="close-circle" label="Wrong" value={String(wrong)} tint={Colors.error} />
          </View>
          <View style={[s.statsRow, { marginBottom: 0 }]}>
            <StatPill icon="time-outline" label="Total time" value={formatDuration(sec)} tint={Colors.primary} />
            <StatPill icon="speedometer-outline" label="Avg / Q" value={`${avgSec}s`} tint={Colors.warning} />
          </View>
        </View>

        {/* Actions */}
        <View style={{ marginTop: 16, gap: 10 }}>
          {failedSet ? (
            <Pressable
              onPress={() => router.replace({ pathname: '/practice/[topicId]', params: { topicId, mode, setIndex: String(setIdx) } })}
              accessibilityLabel={`Retry set ${setIdx}`}
              style={[s.actionBtn, { backgroundColor: Colors.warning }]}
            >
              <Ionicons name="refresh" size={17} color="#fff" />
              <Text style={s.actionBtnText}>Retry Set {setIdx}</Text>
            </Pressable>
          ) : passedSet ? (
            <Pressable
              onPress={() => router.replace({ pathname: '/practice/sets', params: { topicId } })}
              accessibilityLabel="Continue to next set"
              style={[s.actionBtn, { backgroundColor: Colors.primaryContainer }]}
            >
              <Ionicons name="arrow-forward" size={17} color="#fff" />
              <Text style={s.actionBtnText}>Continue</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => router.replace({ pathname: '/practice/[topicId]', params: { topicId, mode } })}
              accessibilityLabel={Strings.practice.practiceAgain}
              style={[s.actionBtn, { backgroundColor: Colors.primaryContainer }]}
            >
              <Ionicons name="refresh" size={17} color="#fff" />
              <Text style={s.actionBtnText}>{Strings.practice.practiceAgain}</Text>
            </Pressable>
          )}

          <Pressable
            onPress={() => inSetMode
              ? router.replace({ pathname: '/practice/sets', params: { topicId } })
              : router.replace('/(tabs)/practice')
            }
            accessibilityLabel={inSetMode ? 'Back to sets' : Strings.practice.backToTopics}
            style={s.ghostBtn}
          >
            <Text style={s.ghostBtnText}>
              {inSetMode ? 'Back to Sets' : Strings.practice.backToTopics}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  heroCard: {
    backgroundColor: Colors.card, borderRadius: 22, padding: 24,
    alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  gradeIcon: { width: 80, height: 80, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  resultTitle: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_600SemiBold', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 4 },
  grade: { fontSize: 16, fontFamily: 'Inter_600SemiBold', marginBottom: 16 },
  scoreWrap: { alignItems: 'center', marginBottom: 16 },
  scorePct: { fontSize: 64, color: Colors.text, fontFamily: 'Inter_600SemiBold', letterSpacing: -3, lineHeight: 70 },
  scorePctSuffix: { fontSize: 28, letterSpacing: 0 },
  scoreDetail: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_400Regular', marginTop: 4 },
  modePill: {
    borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6,
    borderWidth: 1, marginBottom: 16,
  },
  modePillText: { fontSize: 12, color: Colors.primary, fontFamily: 'Inter_600SemiBold', textTransform: 'capitalize' },
  setBanner: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 14, padding: 14, marginBottom: 16,
    borderWidth: 1, width: '100%',
  },
  setBannerTitle: { fontSize: 13, fontFamily: 'Inter_600SemiBold', marginBottom: 2 },
  setBannerDesc: { fontSize: 11, color: Colors.muted, fontFamily: 'Inter_400Regular' },
  statsRow: { flexDirection: 'row', gap: 10, width: '100%', marginBottom: 10 },
  statPill: { flex: 1, borderRadius: 14, paddingVertical: 14, alignItems: 'center', borderWidth: 1 },
  statValue: { fontSize: 20, color: Colors.text, fontFamily: 'Inter_600SemiBold', marginTop: 6, letterSpacing: -0.5 },
  statLabel: { fontSize: 11, color: Colors.muted, fontFamily: 'Inter_400Regular', marginTop: 2 },
  actionBtn: {
    borderRadius: 16, paddingVertical: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  actionBtnText: { color: '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  ghostBtn: {
    borderRadius: 16, paddingVertical: 16,
    alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  ghostBtnText: { color: Colors.text, fontFamily: 'Inter_600SemiBold', fontSize: 14 },
});
