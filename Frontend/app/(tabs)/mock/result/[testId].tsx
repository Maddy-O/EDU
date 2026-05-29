import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';
import { useMockResult } from '@/hooks/useMockTest';
import { ErrorState } from '@/components/ui/ErrorState';
import { MockResultQuestion } from '@/types';

function pctColor(pct: number): string {
  if (pct >= 80) return Colors.success;
  if (pct >= 50) return Colors.primary;
  if (pct >= 30) return Colors.warning;
  return Colors.error;
}

// ─── SectionBar ───────────────────────────────────────────────────────────────

function SectionBar({ unit, attempted, correct, totalInUnit }: {
  unit: string; attempted: number; correct: number; totalInUnit: number;
}) {
  const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
  const fillPct = totalInUnit > 0 ? Math.round((correct / totalInUnit) * 100) : 0;
  return (
    <View style={s.sectionBar}>
      <View style={s.sectionBarHeader}>
        <Text style={s.sectionBarLabel}>{unit}</Text>
        <Text style={s.sectionBarScore}>{correct}/{totalInUnit} · {accuracy}% accuracy</Text>
      </View>
      <View style={s.barTrack}>
        <View style={[s.barFill, { width: `${fillPct}%` as any, backgroundColor: pctColor(fillPct) }]} />
      </View>
    </View>
  );
}

// ─── ReviewItem ───────────────────────────────────────────────────────────────

function ReviewItem({ q, idx }: { q: MockResultQuestion; idx: number }) {
  const [expanded, setExpanded] = useState(false);
  const correct = q.is_correct === true;
  const skipped = !q.your_label;
  const accent = skipped ? Colors.muted : correct ? Colors.success : Colors.error;
  const labelBg = skipped ? Colors.surfaceContainerHigh : correct ? `${Colors.success}15` : `${Colors.error}15`;

  return (
    <Pressable
      onPress={() => setExpanded((v) => !v)}
      accessibilityLabel={`Question ${idx + 1}`}
      style={s.reviewItem}
    >
      <View style={s.reviewItemHeader}>
        <View style={[s.reviewQNum, { backgroundColor: labelBg }]}>
          <Text style={[s.reviewQNumText, { color: accent }]}>Q{idx + 1}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.reviewStatement} numberOfLines={expanded ? 0 : 2}>{q.statement}</Text>
          <Text style={s.reviewUnit}>{q.unit}</Text>
        </View>
        <Ionicons
          name={skipped ? 'remove-circle-outline' : correct ? 'checkmark-circle' : 'close-circle'}
          size={22} color={accent} style={{ marginLeft: 8 }}
        />
      </View>

      {expanded && (
        <View style={s.reviewExpanded}>
          {q.options.map((opt) => {
            const lbl = opt.label;
            const isCorrect = lbl === q.correct_label;
            const isYours = lbl === q.your_label;
            const borderColor = isCorrect ? Colors.success : isYours ? Colors.error : Colors.border;
            const bg = isCorrect ? `${Colors.success}12` : isYours ? `${Colors.error}12` : 'transparent';
            return (
              <View key={lbl} style={[s.reviewOpt, { borderColor, backgroundColor: bg }]}>
                <View style={[s.reviewOptLabel, { backgroundColor: isCorrect ? Colors.success : isYours ? Colors.error : Colors.surfaceContainerHigh }]}>
                  <Text style={[s.reviewOptLabelText, { color: isCorrect || isYours ? '#fff' : Colors.muted }]}>{lbl}</Text>
                </View>
                <Text style={s.reviewOptText}>{opt.value}</Text>
                {isCorrect && <Text style={[s.reviewOptTag, { color: Colors.success }]}>{Strings.mock.correctAnswer}</Text>}
                {isYours && !isCorrect && <Text style={[s.reviewOptTag, { color: Colors.error }]}>{Strings.mock.yourAnswer}</Text>}
              </View>
            );
          })}
          {skipped && (
            <View style={s.skippedNote}>
              <Text style={s.skippedNoteText}>{Strings.mock.youSkipped}</Text>
            </View>
          )}
          {q.solution ? (
            <View style={s.solutionBox}>
              <Text style={s.solutionLabel}>{Strings.mock.solution}</Text>
              <Text style={s.solutionText}>{q.solution}</Text>
            </View>
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function MockResultScreen() {
  const { testId } = useLocalSearchParams<{ testId: string }>();
  const { data, isLoading, isError, error, refetch } = useMockResult(testId);

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={Colors.primaryContainer} />
        <Text style={s.loadingText}>{Strings.common.loading}</Text>
      </SafeAreaView>
    );
  }
  if (isError || !data) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
        <ErrorState message={error instanceof Error ? error.message : Strings.common.error} onRetry={refetch} />
      </SafeAreaView>
    );
  }

  const totalsByUnit: Record<string, number> = {};
  for (const q of data.questions) {
    totalsByUnit[q.unit] = (totalsByUnit[q.unit] ?? 0) + 1;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Back nav */}
        <Pressable
          onPress={() => router.replace({ pathname: '/(tabs)/mock' })}
          accessibilityLabel={Strings.mock.backToList}
          style={s.backRow}
        >
          <Ionicons name="chevron-back" size={20} color={Colors.muted} />
          <Text style={s.backText}>{Strings.mock.backToList}</Text>
        </Pressable>

        {/* ── Score hero ────────────────────────────────────────────────── */}
        <View style={s.heroCard}>
          <Text style={s.heroEyebrow}>{Strings.mock.resultTitle}</Text>
          <View style={s.scoreRow}>
            <Text style={s.scoreMain}>{data.score}</Text>
            <Text style={s.scoreOf}>/ {data.total}</Text>
          </View>
          <View style={s.heroPills}>
            <View style={s.heroPill}>
              <Ionicons name="checkmark-circle" size={13} color={Colors.primary} />
              <Text style={s.heroPillText}>{Math.round(data.percent)}% {Strings.mock.percent.toLowerCase()}</Text>
            </View>
            <View style={s.heroPill}>
              <Text style={s.heroPillText}>{data.total - data.score} {Strings.mock.incorrect.toLowerCase()}</Text>
            </View>
          </View>
        </View>

        {/* ── Section scores ────────────────────────────────────────────── */}
        {data.by_unit.length > 0 && (
          <View style={s.card}>
            <Text style={s.sectionHead}>{Strings.mock.sectionScore}</Text>
            {data.by_unit.map((u) => (
              <SectionBar key={u.unit} unit={u.unit} attempted={u.attempted} correct={u.correct} totalInUnit={totalsByUnit[u.unit] ?? 0} />
            ))}
          </View>
        )}

        {/* ── Review ───────────────────────────────────────────────────── */}
        <View style={s.reviewHeader}>
          <Ionicons name="list-outline" size={17} color={Colors.text} />
          <Text style={s.reviewTitle}>{Strings.mock.reviewPaper}</Text>
          <Text style={s.reviewHint}>Tap to expand</Text>
        </View>
        {data.questions.map((q, i) => <ReviewItem key={q.template_id} q={q} idx={i} />)}

        <Pressable
          onPress={() => router.replace({ pathname: '/(tabs)/mock' })}
          accessibilityLabel={Strings.mock.backToList}
          style={s.backBtn}
        >
          <Text style={s.backBtnText}>{Strings.mock.backToList}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  backRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, marginBottom: 16, gap: 4 },
  backText: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_500Medium' },
  heroCard: {
    backgroundColor: Colors.card, borderRadius: 20, padding: 20, marginBottom: 16,
    borderWidth: 1, borderColor: 'rgba(99,102,241,0.25)',
  },
  heroEyebrow: { fontSize: 10, color: Colors.muted, fontFamily: 'Inter_600SemiBold', letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: 10 },
  scoreRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 14 },
  scoreMain: { fontSize: 60, color: Colors.text, fontFamily: 'Inter_600SemiBold', letterSpacing: -3, lineHeight: 64 },
  scoreOf: { fontSize: 22, color: Colors.muted, fontFamily: 'Inter_600SemiBold', marginBottom: 10, marginLeft: 6 },
  heroPills: { flexDirection: 'row', gap: 8 },
  heroPill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: `${Colors.primaryContainer}14`, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  heroPillText: { fontSize: 12, color: Colors.primary, fontFamily: 'Inter_600SemiBold' },
  card: { backgroundColor: Colors.card, borderRadius: 18, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  sectionHead: { fontSize: 10, color: Colors.muted, fontFamily: 'Inter_600SemiBold', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 14 },
  sectionBar: { marginBottom: 14 },
  sectionBarHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  sectionBarLabel: { fontSize: 13, color: Colors.text, fontFamily: 'Inter_600SemiBold' },
  sectionBarScore: { fontSize: 11, color: Colors.muted, fontFamily: 'Inter_400Regular' },
  barTrack: { height: 7, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 999, overflow: 'hidden' },
  barFill: { height: 7, borderRadius: 999 },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 },
  reviewTitle: { flex: 1, fontSize: 15, color: Colors.text, fontFamily: 'Inter_600SemiBold' },
  reviewHint: { fontSize: 11, color: Colors.muted, fontFamily: 'Inter_400Regular' },
  reviewItem: { backgroundColor: Colors.card, borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  reviewItemHeader: { flexDirection: 'row', alignItems: 'flex-start' },
  reviewQNum: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, marginRight: 10, alignSelf: 'flex-start' },
  reviewQNumText: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  reviewStatement: { fontSize: 13, color: Colors.text, fontFamily: 'Inter_400Regular', lineHeight: 20 },
  reviewUnit: { fontSize: 11, color: Colors.muted, fontFamily: 'Inter_400Regular', marginTop: 3 },
  reviewExpanded: { marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.07)' },
  reviewOpt: { flexDirection: 'row', alignItems: 'center', borderRadius: 10, padding: 10, marginBottom: 8, borderWidth: 1 },
  reviewOptLabel: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  reviewOptLabelText: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  reviewOptText: { flex: 1, fontSize: 13, color: Colors.text, fontFamily: 'Inter_400Regular' },
  reviewOptTag: { fontSize: 11, fontFamily: 'Inter_600SemiBold', marginLeft: 6 },
  skippedNote: { backgroundColor: Colors.surfaceContainerLow, borderRadius: 10, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: Colors.border },
  skippedNoteText: { fontSize: 12, color: Colors.muted, fontFamily: 'Inter_400Regular' },
  solutionBox: { backgroundColor: `${Colors.primaryContainer}08`, borderRadius: 10, padding: 12, marginTop: 4 },
  solutionLabel: { fontSize: 10, color: Colors.primary, fontFamily: 'Inter_600SemiBold', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 6 },
  solutionText: { fontSize: 13, color: Colors.text, fontFamily: 'Inter_400Regular', lineHeight: 20 },
  backBtn: { borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 8, borderWidth: 1, borderColor: Colors.primary },
  backBtnText: { fontSize: 14, color: Colors.primary, fontFamily: 'Inter_600SemiBold' },
  loadingText: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_400Regular', marginTop: 12 },
});
