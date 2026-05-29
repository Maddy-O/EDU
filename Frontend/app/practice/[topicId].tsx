import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuestions, useSubmitPractice } from '@/hooks/usePractice';
import { getLastRawPayload } from '@/services/practice';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';
import { PracticeMode, Question, QuestionOption, SubmitAnswer } from '@/types';

type AnswerState = 'unanswered' | 'correct' | 'incorrect';

function formatTime(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const sec = totalSeconds % 60;
  return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
}

// ─── OptionButton ─────────────────────────────────────────────────────────────

function OptionButton({ option, index, selected, answerState, correctId, onPress }: {
  option: QuestionOption; index: number; selected: boolean;
  answerState: AnswerState; correctId: string; onPress: () => void;
}) {
  const answered = answerState !== 'unanswered';
  const isCorrect = option.id === correctId;

  let borderColor = 'rgba(255,255,255,0.08)';
  let bgColor = Colors.card;
  let letterBg = Colors.surfaceContainerHigh;
  let letterColor = Colors.muted;
  let textWeight: 'normal' | '600' = 'normal';

  if (answered) {
    if (isCorrect) {
      borderColor = Colors.success; bgColor = `${Colors.success}10`;
      letterBg = Colors.success; letterColor = '#fff'; textWeight = '600';
    } else if (selected) {
      borderColor = Colors.error; bgColor = `${Colors.error}10`;
      letterBg = Colors.error; letterColor = '#fff';
    }
  } else if (selected) {
    borderColor = Colors.primary; bgColor = `${Colors.primary}10`;
    letterBg = Colors.primary; letterColor = '#fff'; textWeight = '600';
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={answered}
      accessibilityLabel={option.text}
      style={[s.option, { borderColor, backgroundColor: bgColor }]}
    >
      <View style={[s.optionLetter, { backgroundColor: letterBg }]}>
        <Text style={[s.optionLetterText, { color: letterColor }]}>
          {String.fromCharCode(65 + index)}
        </Text>
      </View>
      <Text style={[s.optionText, { fontWeight: textWeight }]}>{option.text}</Text>
      {answered && isCorrect && <Ionicons name="checkmark-circle" size={20} color={Colors.success} style={{ marginLeft: 8 }} />}
      {answered && selected && !isCorrect && <Ionicons name="close-circle" size={20} color={Colors.error} style={{ marginLeft: 8 }} />}
    </Pressable>
  );
}

// ─── VerdictPanel ─────────────────────────────────────────────────────────────

function VerdictPanel({ answerState, question }: { answerState: AnswerState; question: Question }) {
  const isCorrect = answerState === 'correct';
  const accent = isCorrect ? Colors.success : Colors.error;
  const correctText = question.options.find((o) => o.id === question.correct_option_id)?.text;

  return (
    <View style={[s.verdict, { backgroundColor: `${accent}10`, borderColor: `${accent}40` }]}>
      <View style={s.verdictHeader}>
        <Ionicons name={isCorrect ? 'checkmark-circle' : 'close-circle'} size={20} color={accent} />
        <Text style={[s.verdictLabel, { color: accent }]}>
          {isCorrect ? Strings.practice.correct : Strings.practice.incorrect}
        </Text>
      </View>
      {!isCorrect && correctText && (
        <View style={s.correctAnswerBox}>
          <Text style={s.correctAnswerEyebrow}>Correct answer</Text>
          <Text style={s.correctAnswerText}>{correctText}</Text>
        </View>
      )}
      {question.explanation ? (
        <View>
          <Text style={s.explanationEyebrow}>{Strings.practice.explanation}</Text>
          <Text style={s.explanationText}>{question.explanation}</Text>
        </View>
      ) : null}
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function QuestionScreen() {
  const params = useLocalSearchParams<{ topicId: string; mode: PracticeMode; setIndex?: string }>();
  const topicId = params.topicId;
  const mode = params.mode ?? 'foundation';
  const currentSet = params.setIndex ? Number(params.setIndex) : undefined;
  const { data: questions, isLoading, isError, error } = useQuestions(topicId, mode, true, currentSet);
  const submitMutation = useSubmitPractice();

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [answerState, setAnswerState] = useState<AnswerState>('unanswered');
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const answersRef = useRef<SubmitAnswer[]>([]);
  const startedAtRef = useRef<number>(Date.now());
  const accumulatedRef = useRef<number>(0);

  const question = questions?.[index];
  const total = questions?.length ?? 0;
  const isLast = index === total - 1;
  const progress = total > 0 ? (index + 1) / total : 0;

  useEffect(() => {
    if (!questions?.length) return;
    const id = setInterval(() => {
      if (paused) return;
      setElapsed(Math.floor((accumulatedRef.current + (Date.now() - startedAtRef.current)) / 1000));
    }, 500);
    return () => clearInterval(id);
  }, [questions, paused]);

  const togglePause = () => {
    if (paused) {
      startedAtRef.current = Date.now();
      setPaused(false);
    } else {
      accumulatedRef.current += Date.now() - startedAtRef.current;
      setPaused(true);
    }
  };

  const totalElapsedMs = useMemo(
    () => paused ? accumulatedRef.current : accumulatedRef.current + (Date.now() - startedAtRef.current),
    [elapsed, paused],
  );

  const handleSelect = (optionId: string) => {
    if (answerState !== 'unanswered' || paused) return;
    setSelected(optionId);
    const correct = optionId === question?.correct_option_id;
    setAnswerState(correct ? 'correct' : 'incorrect');
    if (correct) setScore((s) => s + 1);
    if (question) answersRef.current.push({ question_id: question.id, selected_option_id: optionId });
  };

  const finishSession = async () => {
    const finalSeconds = Math.floor(
      (paused ? accumulatedRef.current : accumulatedRef.current + (Date.now() - startedAtRef.current)) / 1000,
    );
    let setUnlocked: boolean | undefined;
    try {
      const result = await submitMutation.mutateAsync({
        topic_id: topicId, mode, answers: answersRef.current, set_index: currentSet,
      });
      if (currentSet !== undefined) setUnlocked = !!result?.set_unlocked;
    } catch {
      if (currentSet !== undefined) setUnlocked = false;
    }
    router.replace({
      pathname: '/practice/results',
      params: {
        score: String(score), total: String(total), mode, topicId,
        seconds: String(finalSeconds),
        setIndex: currentSet !== undefined ? String(currentSet) : undefined,
        setUnlocked: setUnlocked === undefined ? undefined : setUnlocked ? '1' : '0',
      },
    });
  };

  const handleNext = () => {
    if (isLast) { finishSession(); return; }
    setIndex((i) => i + 1);
    setSelected(null);
    setAnswerState('unanswered');
  };

  const handleQuit = () => {
    Alert.alert('Quit session?', 'Your progress on this session will not be saved.', [
      { text: 'Keep practicing', style: 'cancel' },
      { text: 'Quit', style: 'destructive', onPress: () => router.back() },
    ]);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={Colors.primaryContainer} />
        <Text style={s.loadingText}>Loading questions…</Text>
      </SafeAreaView>
    );
  }

  if (isError || !questions?.length) {
    const rawPayload = getLastRawPayload(`questions:${topicId}:${mode}:${currentSet ?? 'all'}`);
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
        <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 60 }}>
          <View style={{ alignItems: 'center', marginBottom: 16 }}>
            <Ionicons name="alert-circle-outline" size={48} color={Colors.outlineVariant} />
            <Text style={s.errorTitle}>{Strings.common.error}</Text>
            <Text style={s.errorMsg}>{(error as Error)?.message ?? 'No questions found'}</Text>
          </View>
          <View style={s.debugCard}>
            <Text style={s.debugLabel}>Request</Text>
            <Text style={s.debugText} selectable>
              GET /practice/questions?topic_id={topicId}&mode={mode}{currentSet ? `&set_index=${currentSet}` : ''}
            </Text>
            <Text style={[s.debugLabel, { marginTop: 10 }]}>Raw API response</Text>
            <Text style={s.debugText} selectable>
              {rawPayload === undefined ? '(no response captured)' : JSON.stringify(rawPayload, null, 2)}
            </Text>
          </View>
          <Pressable onPress={() => router.back()} accessibilityLabel={Strings.common.back} style={s.retryBtn}>
            <Text style={s.retryText}>{Strings.common.back}</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const answered = answerState !== 'unanswered';
  const timerLow = totalElapsedMs > 1000 * 60 * 10;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      {/* ── Top bar ─────────────────────────────────────────────────────────── */}
      <View style={s.topBar}>
        <Pressable onPress={handleQuit} accessibilityLabel="Quit session" style={s.quitBtn}>
          <Ionicons name="close" size={18} color={Colors.text} />
        </Pressable>

        <View style={s.topBarCenter}>
          <Text style={s.counter}>{index + 1}<Text style={s.counterTotal}> / {total}</Text></Text>
          <View style={s.modeBadge}>
            <Text style={s.modeBadgeText}>
              {currentSet ? `${Strings.practice.setNumber} ${currentSet}` : mode}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={togglePause}
          accessibilityLabel={paused ? 'Resume timer' : 'Pause timer'}
          style={[s.timerBtn, paused && s.timerBtnPaused]}
        >
          <Ionicons
            name={paused ? 'play' : 'time-outline'}
            size={13}
            color={paused ? Colors.warning : timerLow ? Colors.error : Colors.text}
          />
          <Text style={[s.timerText, { color: paused ? Colors.warning : timerLow ? Colors.error : Colors.text }]}>
            {formatTime(elapsed)}
          </Text>
        </Pressable>
      </View>

      {/* ── Progress bar ────────────────────────────────────────────────────── */}
      <View style={s.progressTrack}>
        <View style={[s.progressFill, { width: `${progress * 100}%` as any }]} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Question card */}
        <View style={s.questionCard}>
          <Text style={s.questionEyebrow}>Question {index + 1}</Text>
          <Text style={s.questionText}>{question?.text}</Text>
        </View>

        {question?.options.map((opt, i) => (
          <OptionButton
            key={opt.id}
            option={opt}
            index={i}
            selected={selected === opt.id}
            answerState={answerState}
            correctId={question.correct_option_id}
            onPress={() => handleSelect(opt.id)}
          />
        ))}

        {answered && question ? <VerdictPanel answerState={answerState} question={question} /> : null}
      </ScrollView>

      {/* ── Next button ─────────────────────────────────────────────────────── */}
      {answered && (
        <View style={s.nextBar}>
          <Pressable
            onPress={handleNext}
            disabled={submitMutation.isPending}
            accessibilityLabel={isLast ? Strings.practice.finish : Strings.practice.next}
            style={s.nextBtn}
          >
            {submitMutation.isPending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Text style={s.nextBtnText}>{isLast ? Strings.practice.finish : Strings.practice.next}</Text>
                <Ionicons name={isLast ? 'flag' : 'arrow-forward'} size={17} color="#fff" />
              </>
            )}
          </Pressable>
        </View>
      )}

      {paused && !answered && (
        <View style={s.pauseBar}>
          <Ionicons name="pause-circle" size={19} color={Colors.warning} />
          <Text style={s.pauseText}>Paused — tap timer to resume</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, gap: 10 },
  quitBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.card, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
  },
  topBarCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  counter: { fontSize: 14, color: Colors.text, fontFamily: 'Inter_600SemiBold' },
  counterTotal: { color: Colors.muted, fontFamily: 'Inter_400Regular' },
  modeBadge: { backgroundColor: `${Colors.primaryContainer}14`, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  modeBadgeText: { fontSize: 11, color: Colors.primary, fontFamily: 'Inter_600SemiBold', textTransform: 'capitalize' },
  timerBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: Colors.card, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 999, paddingHorizontal: 12, height: 34,
  },
  timerBtnPaused: { backgroundColor: 'rgba(245,158,11,0.1)', borderColor: 'rgba(245,158,11,0.35)' },
  timerText: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  progressTrack: { height: 4, backgroundColor: 'rgba(255,255,255,0.07)', marginHorizontal: 16, borderRadius: 999, marginBottom: 16 },
  progressFill: { height: 4, backgroundColor: Colors.primaryContainer, borderRadius: 999 },
  questionCard: { backgroundColor: Colors.card, borderRadius: 18, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  questionEyebrow: { fontSize: 10, color: Colors.muted, fontFamily: 'Inter_600SemiBold', letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: 10 },
  questionText: { fontSize: 16, color: Colors.text, fontFamily: 'Inter_500Medium', lineHeight: 26 },
  option: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 14, paddingHorizontal: 14, paddingVertical: 14,
    marginBottom: 10, borderWidth: 1,
  },
  optionLetter: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  optionLetterText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  optionText: { flex: 1, fontSize: 14, color: Colors.text, fontFamily: 'Inter_400Regular', lineHeight: 20 },
  verdict: { borderRadius: 14, padding: 16, marginTop: 4, marginBottom: 8, borderWidth: 1 },
  verdictHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  verdictLabel: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  correctAnswerBox: { backgroundColor: Colors.card, borderRadius: 10, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)' },
  correctAnswerEyebrow: { fontSize: 10, color: Colors.muted, fontFamily: 'Inter_600SemiBold', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 6 },
  correctAnswerText: { fontSize: 14, color: Colors.text, fontFamily: 'Inter_400Regular', lineHeight: 20 },
  explanationEyebrow: { fontSize: 10, color: Colors.muted, fontFamily: 'Inter_600SemiBold', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 6 },
  explanationText: { fontSize: 14, color: Colors.text, fontFamily: 'Inter_400Regular', lineHeight: 20 },
  nextBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: Colors.card, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.07)',
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24,
  },
  nextBtn: {
    backgroundColor: Colors.primaryContainer, borderRadius: 14,
    paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  nextBtnText: { color: '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  pauseBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: 'rgba(245,158,11,0.1)', borderTopWidth: 1, borderTopColor: 'rgba(245,158,11,0.35)',
    paddingHorizontal: 16, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  pauseText: { fontSize: 14, color: Colors.warning, fontFamily: 'Inter_600SemiBold' },
  loadingText: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_400Regular', marginTop: 12 },
  errorTitle: { fontSize: 16, color: Colors.text, fontFamily: 'Inter_600SemiBold', marginTop: 16, marginBottom: 6 },
  errorMsg: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  debugCard: { backgroundColor: Colors.card, borderRadius: 14, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  debugLabel: { fontSize: 10, color: Colors.muted, fontFamily: 'Inter_600SemiBold', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 6 },
  debugText: { fontSize: 12, color: Colors.text, fontFamily: 'Inter_400Regular' },
  retryBtn: { backgroundColor: Colors.primaryContainer, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 14, alignItems: 'center' },
  retryText: { color: '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 14 },
});
