import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator, Alert, Modal, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';
import { useMockResult, useSubmitMockPaper } from '@/hooks/useMockTest';
import { useMockTestStore } from '@/stores/mockTestStore';
import { ErrorState } from '@/components/ui/ErrorState';
import { MockAnswerLabel, MockResultQuestion, MockSubmitAnswer } from '@/types';

const LABELS: MockAnswerLabel[] = ['A', 'B', 'C', 'D'];

function fmtTime(remainingMs: number): string {
  const total = Math.max(0, Math.floor(remainingMs / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = total % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

// ─── OptionRow ────────────────────────────────────────────────────────────────

function OptionRow({ label, text, selected, onPress }: {
  label: MockAnswerLabel; text: string; selected: boolean; onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={`Option ${label}`}
      style={[
        s.option,
        selected && { borderColor: Colors.primary, backgroundColor: `${Colors.primaryContainer}08` },
      ]}
    >
      <View style={[s.optionLabel, selected && { backgroundColor: Colors.primary }]}>
        <Text style={[s.optionLabelText, { color: selected ? '#fff' : Colors.muted }]}>{label}</Text>
      </View>
      <Text style={[s.optionText, selected && { fontWeight: '600' }]}>{text}</Text>
      {selected && <Ionicons name="checkmark-circle" size={20} color={Colors.primary} style={{ marginLeft: 8 }} />}
    </Pressable>
  );
}

// ─── QuestionPalette ──────────────────────────────────────────────────────────

function QuestionPalette({ visible, onClose, questions, answers, currentIdx, onJump }: {
  visible: boolean; onClose: () => void; questions: MockResultQuestion[];
  answers: Record<string, MockAnswerLabel | null>; currentIdx: number; onJump: (idx: number) => void;
}) {
  const answered = questions.filter((q) => answers[q.template_id]).length;
  const notAnswered = questions.length - answered;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable onPress={onClose} accessibilityLabel="Close" style={s.paletteOverlay}>
        <Pressable onPress={() => {}} style={s.paletteSheet}>
          <View style={s.paletteHandle} />
          <View style={s.paletteHeader}>
            <Text style={s.paletteTitle}>{Strings.mock.review}</Text>
            <Pressable onPress={onClose} accessibilityLabel="Close palette">
              <Ionicons name="close" size={22} color={Colors.muted} />
            </Pressable>
          </View>
          <View style={s.paletteStats}>
            <View style={[s.paletteStat, { backgroundColor: `${Colors.primaryContainer}14` }]}>
              <View style={[s.paletteDot, { backgroundColor: Colors.primary }]} />
              <Text style={[s.paletteStatText, { color: Colors.primary }]}>{answered} {Strings.mock.answered.toLowerCase()}</Text>
            </View>
            <View style={[s.paletteStat, { backgroundColor: Colors.surfaceContainerHigh }]}>
              <View style={[s.paletteDot, { backgroundColor: Colors.muted }]} />
              <Text style={s.paletteStatText}>{notAnswered} {Strings.mock.notAnswered.toLowerCase()}</Text>
            </View>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={s.paletteGrid}>
              {questions.map((q, i) => {
                const isCurrent = i === currentIdx;
                const isAnswered = !!answers[q.template_id];
                const bg = isCurrent ? Colors.primary : isAnswered ? `${Colors.primaryContainer}15` : Colors.surfaceContainerLow;
                const fg = isCurrent ? '#fff' : isAnswered ? Colors.primary : Colors.muted;
                const border = isCurrent ? Colors.primary : isAnswered ? `${Colors.primaryContainer}40` : Colors.border;
                return (
                  <Pressable
                    key={q.template_id}
                    onPress={() => { onJump(i); onClose(); }}
                    accessibilityLabel={`Go to question ${i + 1}`}
                    style={[s.paletteCell, { backgroundColor: bg, borderColor: border }]}
                  >
                    <Text style={[s.paletteCellText, { color: fg }]}>{i + 1}</Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function TakeMockPaperScreen() {
  const { testId } = useLocalSearchParams<{ testId: string }>();
  const { data, isLoading, isError, error, refetch } = useMockResult(testId);
  const submitMutation = useSubmitMockPaper();

  const paper = useMockTestStore((st) => st.paper);
  const setAnswerStore = useMockTestStore((st) => st.setAnswer);
  const clearPaper = useMockTestStore((st) => st.clear);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [now, setNow] = useState(Date.now());
  const submittedRef = useRef(false);

  useEffect(() => {
    if (!paper || paper.testId !== testId || !paper.deadlineMs) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [paper, testId]);

  const questions = data?.questions ?? [];
  const answers = useMemo(() => {
    if (paper?.testId === testId) return paper.answers;
    return {} as Record<string, MockAnswerLabel | null>;
  }, [paper, testId]);

  const answeredCount = Object.values(answers).filter(Boolean).length;
  const remainingMs = paper?.deadlineMs && paper.testId === testId ? paper.deadlineMs - now : null;

  const doSubmit = (silent = false) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const answerList: MockSubmitAnswer[] = [];
    for (const q of questions) {
      const sel = answers[q.template_id];
      if (sel) answerList.push({ template_id: q.template_id, selected_label: sel });
    }
    const payload = answerList.length > 0
      ? answerList
      : [{ template_id: questions[0]?.template_id ?? '', selected_label: 'A' as MockAnswerLabel }];
    submitMutation.mutate(
      { testId, answers: payload },
      {
        onSuccess: () => {
          clearPaper();
          router.replace({ pathname: '/(tabs)/mock/result/[testId]', params: { testId } });
        },
        onError: (e: unknown) => {
          submittedRef.current = false;
          if (!silent) Alert.alert(Strings.common.error, e instanceof Error ? e.message : String(e));
        },
      },
    );
  };

  useEffect(() => {
    if (remainingMs !== null && remainingMs <= 0 && !submittedRef.current) {
      Alert.alert(Strings.mock.timeUp);
      doSubmit(true);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingMs]);

  const onConfirmSubmit = () => {
    const unanswered = questions.length - answeredCount;
    const msg = unanswered > 0
      ? `${unanswered} ${Strings.mock.notAnswered.toLowerCase()}. ${Strings.mock.submitConfirmDesc}`
      : Strings.mock.submitConfirmDesc;
    Alert.alert(Strings.mock.submitConfirm, msg, [
      { text: Strings.common.cancel, style: 'cancel' },
      { text: Strings.mock.submit, style: 'destructive', onPress: () => doSubmit() },
    ]);
  };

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
  if (data.status === 'submitted') {
    router.replace({ pathname: '/(tabs)/mock/result/[testId]', params: { testId } });
    return null;
  }

  const q = questions[currentIdx];
  if (!q) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
        <ErrorState message="Paper has no questions." />
      </SafeAreaView>
    );
  }

  const selected = answers[q.template_id] ?? null;
  const progressPct = ((currentIdx + 1) / questions.length) * 100;
  const isLast = currentIdx === questions.length - 1;
  const timerCritical = remainingMs !== null && remainingMs < 60_000;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }} edges={['top']}>
      {/* ── Sticky header ───────────────────────────────────────────────────── */}
      <View style={s.stickyHeader}>
        <View style={s.stickyHeaderRow}>
          <Pressable
            onPress={() => {
              Alert.alert(
                'Leave paper?',
                'Your answers so far are kept on this device. The paper stays in progress on the server until you submit it.',
                [
                  { text: Strings.common.cancel, style: 'cancel' },
                  { text: 'Leave', onPress: () => router.back() },
                ],
              );
            }}
            accessibilityLabel={Strings.common.back}
            style={s.headerBackBtn}
          >
            <Ionicons name="chevron-back" size={22} color={Colors.text} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={s.headerCounter}>{Strings.mock.question} {currentIdx + 1} {Strings.mock.of} {questions.length}</Text>
            <Text style={s.headerUnit} numberOfLines={1}>{q.unit}</Text>
          </View>
          {remainingMs !== null && (
            <View style={[s.timerBadge, timerCritical && s.timerBadgeCritical]}>
              <Ionicons name="time-outline" size={13} color={timerCritical ? Colors.error : Colors.primary} />
              <Text style={[s.timerText, { color: timerCritical ? Colors.error : Colors.primary }]}>
                {fmtTime(remainingMs)}
              </Text>
            </View>
          )}
        </View>
        <View style={s.progressTrack}>
          <View style={[s.progressFill, { width: `${progressPct}%` as any }]} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Question card */}
        <View style={s.questionCard}>
          <View style={s.qNumRow}>
            <View style={s.qNumBadge}>
              <Text style={s.qNumText}>Q{currentIdx + 1}</Text>
            </View>
            {selected && (
              <Pressable
                onPress={() => setAnswerStore(q.template_id, null)}
                accessibilityLabel={Strings.mock.clearAnswer}
                style={s.clearBtn}
              >
                <Ionicons name="close-circle-outline" size={15} color={Colors.muted} />
                <Text style={s.clearBtnText}>{Strings.mock.clearAnswer}</Text>
              </Pressable>
            )}
          </View>
          <Text style={s.questionText}>{q.statement}</Text>
        </View>

        {q.options.map((opt, idx) => {
          const lbl = LABELS[idx] ?? (opt.label as MockAnswerLabel);
          return (
            <OptionRow
              key={lbl} label={lbl} text={opt.value}
              selected={selected === lbl}
              onPress={() => setAnswerStore(q.template_id, lbl)}
            />
          );
        })}
      </ScrollView>

      {/* ── Bottom nav ──────────────────────────────────────────────────────── */}
      <View style={s.bottomNav}>
        <Pressable
          onPress={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          disabled={currentIdx === 0}
          accessibilityLabel={Strings.mock.prev}
          style={[s.navBtn, { opacity: currentIdx === 0 ? 0.35 : 1 }]}
        >
          <Ionicons name="chevron-back" size={22} color={Colors.text} />
        </Pressable>

        <Pressable
          onPress={() => setPaletteOpen(true)}
          accessibilityLabel="Open question palette"
          style={s.paletteBtn}
        >
          <Ionicons name="grid-outline" size={17} color={Colors.text} />
          <Text style={s.paletteBtnText}>{answeredCount}/{questions.length}</Text>
        </Pressable>

        <View style={{ flex: 1 }}>
          {isLast ? (
            <Pressable
              onPress={onConfirmSubmit}
              disabled={submitMutation.isPending}
              accessibilityLabel={Strings.mock.submitPaper}
              style={[s.submitBtn, submitMutation.isPending && { opacity: 0.7 }]}
            >
              {submitMutation.isPending ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={s.submitBtnText}>{Strings.mock.submitPaper}</Text>
                  <Ionicons name="checkmark-circle" size={19} color="#fff" />
                </>
              )}
            </Pressable>
          ) : (
            <Pressable
              onPress={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
              accessibilityLabel={Strings.mock.next}
              style={s.nextBtn}
            >
              <Text style={s.nextBtnText}>{Strings.mock.next}</Text>
              <Ionicons name="chevron-forward" size={19} color="#fff" />
            </Pressable>
          )}
        </View>
      </View>

      <QuestionPalette
        visible={paletteOpen} onClose={() => setPaletteOpen(false)}
        questions={questions} answers={answers}
        currentIdx={currentIdx} onJump={setCurrentIdx}
      />
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  stickyHeader: {
    backgroundColor: Colors.card, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.07)',
    paddingHorizontal: 16, paddingTop: 10, paddingBottom: 12,
  },
  stickyHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  headerBackBtn: { marginRight: 8 },
  headerCounter: { fontSize: 14, color: Colors.text, fontFamily: 'Inter_600SemiBold' },
  headerUnit: { fontSize: 11, color: Colors.muted, fontFamily: 'Inter_400Regular', marginTop: 1 },
  timerBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: `${Colors.primaryContainer}14`,
    borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6,
  },
  timerBadgeCritical: { backgroundColor: `${Colors.error}14` },
  timerText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  progressTrack: { height: 4, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 999 },
  progressFill: { height: 4, backgroundColor: Colors.primary, borderRadius: 999 },
  questionCard: { backgroundColor: Colors.card, borderRadius: 18, padding: 18, marginBottom: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  qNumRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  qNumBadge: { backgroundColor: `${Colors.primaryContainer}14`, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, marginRight: 'auto' },
  qNumText: { fontSize: 12, color: Colors.primary, fontFamily: 'Inter_600SemiBold' },
  clearBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  clearBtnText: { fontSize: 12, color: Colors.muted, fontFamily: 'Inter_400Regular' },
  questionText: { fontSize: 15, color: Colors.text, fontFamily: 'Inter_500Medium', lineHeight: 24 },
  option: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.card, borderRadius: 14,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 14, paddingVertical: 14, marginBottom: 10,
  },
  optionLabel: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: Colors.surfaceContainerHigh,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  optionLabelText: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  optionText: { flex: 1, fontSize: 14, color: Colors.text, fontFamily: 'Inter_400Regular', lineHeight: 22 },
  bottomNav: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.card, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.07)',
    paddingHorizontal: 12, paddingTop: 10, paddingBottom: 12,
  },
  navBtn: {
    width: 50, height: 50, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.surfaceContainerHigh,
  },
  paletteBtn: {
    height: 50, borderRadius: 14, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', paddingHorizontal: 14, gap: 6,
    backgroundColor: Colors.surfaceContainerHigh,
  },
  paletteBtnText: { fontSize: 14, color: Colors.text, fontFamily: 'Inter_600SemiBold' },
  submitBtn: {
    height: 50, borderRadius: 14, backgroundColor: Colors.primaryContainer,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  submitBtnText: { fontSize: 14, color: '#fff', fontFamily: 'Inter_600SemiBold' },
  nextBtn: {
    height: 50, borderRadius: 14, backgroundColor: Colors.primaryContainer,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
  },
  nextBtnText: { fontSize: 14, color: '#fff', fontFamily: 'Inter_600SemiBold' },
  paletteOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(9,9,14,0.7)' },
  paletteSheet: {
    backgroundColor: Colors.card, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32, maxHeight: '78%',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  paletteHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.outlineVariant, alignSelf: 'center', marginBottom: 16 },
  paletteHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  paletteTitle: { fontSize: 15, color: Colors.text, fontFamily: 'Inter_600SemiBold' },
  paletteStats: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  paletteStat: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  paletteDot: { width: 8, height: 8, borderRadius: 4 },
  paletteStatText: { fontSize: 12, color: Colors.muted, fontFamily: 'Inter_600SemiBold' },
  paletteGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 8 },
  paletteCell: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  paletteCellText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  loadingText: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_400Regular', marginTop: 12 },
});
