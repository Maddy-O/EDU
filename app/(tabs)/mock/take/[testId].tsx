import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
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
  const s = total % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

// ─── Option row: large tap target, bold visual hierarchy ────────────────────

function OptionRow({
  label,
  text,
  selected,
  onPress,
}: {
  label: MockAnswerLabel;
  text: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={`Option ${label}`}
      className="rounded-2xl px-4 py-4 mb-3 flex-row items-center border-2"
      style={{
        borderColor: selected ? Colors.primary : Colors.border,
        backgroundColor: selected ? '#4F46E508' : Colors.card,
      }}
    >
      <View
        className="w-10 h-10 rounded-2xl items-center justify-center mr-3"
        style={{
          backgroundColor: selected ? Colors.primary : '#F1F5F9',
        }}
      >
        <Text
          className="text-base font-extrabold"
          style={{ color: selected ? '#FFFFFF' : Colors.muted }}
        >
          {label}
        </Text>
      </View>
      <Text
        className="text-base flex-1 leading-6"
        style={{
          color: Colors.text,
          fontWeight: selected ? '700' : '500',
        }}
      >
        {text}
      </Text>
      {selected && (
        <Ionicons
          name="checkmark-circle"
          size={22}
          color={Colors.primary}
          style={{ marginLeft: 8 }}
        />
      )}
    </Pressable>
  );
}

// ─── Question palette: bottom-sheet modal showing all Q statuses ─────────────

function QuestionPalette({
  visible,
  onClose,
  questions,
  answers,
  currentIdx,
  onJump,
}: {
  visible: boolean;
  onClose: () => void;
  questions: MockResultQuestion[];
  answers: Record<string, MockAnswerLabel | null>;
  currentIdx: number;
  onJump: (idx: number) => void;
}) {
  const answered = questions.filter((q) => answers[q.template_id]).length;
  const notAnswered = questions.length - answered;
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable
        onPress={onClose}
        accessibilityLabel="Close"
        className="flex-1 justify-end"
        style={{ backgroundColor: 'rgba(15,23,42,0.4)' }}
      >
        <Pressable
          onPress={() => {}}
          className="bg-card rounded-t-3xl px-5 pt-3 pb-7"
          style={{ maxHeight: '78%' }}
        >
          <View className="items-center mb-3">
            <View
              className="rounded-full"
              style={{
                width: 40,
                height: 4,
                backgroundColor: Colors.border,
              }}
            />
          </View>
          <View className="flex-row items-center mb-3">
            <Text className="text-base font-bold text-text">
              {Strings.mock.review}
            </Text>
            <View className="flex-1" />
            <Pressable
              onPress={onClose}
              accessibilityLabel="Close palette"
              className="p-1.5 -mr-1.5"
            >
              <Ionicons name="close" size={22} color={Colors.muted} />
            </Pressable>
          </View>
          <View className="flex-row gap-2 mb-4">
            <View className="flex-row items-center rounded-full px-3 py-1"
              style={{ backgroundColor: '#4F46E515' }}>
              <View
                className="rounded-full mr-1.5"
                style={{ width: 8, height: 8, backgroundColor: Colors.primary }}
              />
              <Text className="text-xs font-semibold" style={{ color: Colors.primary }}>
                {answered} {Strings.mock.answered.toLowerCase()}
              </Text>
            </View>
            <View className="flex-row items-center rounded-full px-3 py-1"
              style={{ backgroundColor: '#F1F5F9' }}>
              <View
                className="rounded-full mr-1.5"
                style={{ width: 8, height: 8, backgroundColor: Colors.muted }}
              />
              <Text className="text-xs font-semibold text-muted">
                {notAnswered} {Strings.mock.notAnswered.toLowerCase()}
              </Text>
            </View>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View className="flex-row flex-wrap gap-2 pb-2">
              {questions.map((q, i) => {
                const isCurrent = i === currentIdx;
                const isAnswered = !!answers[q.template_id];
                const bg = isCurrent
                  ? Colors.primary
                  : isAnswered
                    ? '#4F46E515'
                    : '#F8FAFC';
                const fg = isCurrent
                  ? '#FFFFFF'
                  : isAnswered
                    ? Colors.primary
                    : Colors.muted;
                const border = isCurrent
                  ? Colors.primary
                  : isAnswered
                    ? '#4F46E540'
                    : Colors.border;
                return (
                  <Pressable
                    key={q.template_id}
                    onPress={() => {
                      onJump(i);
                      onClose();
                    }}
                    accessibilityLabel={`Go to question ${i + 1}`}
                    className="rounded-xl items-center justify-center"
                    style={{
                      width: 44,
                      height: 44,
                      backgroundColor: bg,
                      borderWidth: 1,
                      borderColor: border,
                    }}
                  >
                    <Text className="text-sm font-bold" style={{ color: fg }}>
                      {i + 1}
                    </Text>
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

// ─── Main screen ────────────────────────────────────────────────────────────

export default function TakeMockPaperScreen() {
  const { testId } = useLocalSearchParams<{ testId: string }>();
  const { data, isLoading, isError, error, refetch } = useMockResult(testId);
  const submitMutation = useSubmitMockPaper();

  const paper = useMockTestStore((s) => s.paper);
  const setAnswerStore = useMockTestStore((s) => s.setAnswer);
  const clearPaper = useMockTestStore((s) => s.clear);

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
  const remainingMs =
    paper?.deadlineMs && paper.testId === testId ? paper.deadlineMs - now : null;

  const doSubmit = (silent = false) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const answerList: MockSubmitAnswer[] = [];
    for (const q of questions) {
      const sel = answers[q.template_id];
      if (sel) answerList.push({ template_id: q.template_id, selected_label: sel });
    }
    const payload =
      answerList.length > 0
        ? answerList
        : [
            {
              template_id: questions[0]?.template_id ?? '',
              selected_label: 'A' as MockAnswerLabel,
            },
          ];
    submitMutation.mutate(
      { testId, answers: payload },
      {
        onSuccess: () => {
          clearPaper();
          router.replace({
            pathname: '/(tabs)/mock/result/[testId]',
            params: { testId },
          });
        },
        onError: (e: unknown) => {
          submittedRef.current = false;
          if (!silent) {
            const msg = e instanceof Error ? e.message : String(e);
            Alert.alert(Strings.common.error, msg);
          }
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
    const msg =
      unanswered > 0
        ? `${unanswered} ${Strings.mock.notAnswered.toLowerCase()}. ${Strings.mock.submitConfirmDesc}`
        : Strings.mock.submitConfirmDesc;
    Alert.alert(Strings.mock.submitConfirm, msg, [
      { text: Strings.common.cancel, style: 'cancel' },
      {
        text: Strings.mock.submit,
        style: 'destructive',
        onPress: () => doSubmit(),
      },
    ]);
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text className="text-sm text-muted mt-3">{Strings.common.loading}</Text>
      </SafeAreaView>
    );
  }
  if (isError || !data) {
    return (
      <SafeAreaView className="flex-1 bg-bg">
        <ErrorState
          message={error instanceof Error ? error.message : Strings.common.error}
          onRetry={refetch}
        />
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
      <SafeAreaView className="flex-1 bg-bg">
        <ErrorState message="Paper has no questions." />
      </SafeAreaView>
    );
  }
  const selected = answers[q.template_id] ?? null;
  const progressPct = ((currentIdx + 1) / questions.length) * 100;
  const isLast = currentIdx === questions.length - 1;
  const timerCritical = remainingMs !== null && remainingMs < 60_000;

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['top']}>
      {/* Sticky timer + progress header */}
      <View
        className="px-4 pt-2 pb-3 bg-card border-b border-border"
        style={{
          shadowColor: '#0F172A',
          shadowOpacity: 0.05,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 4 },
          elevation: 2,
        }}
      >
        <View className="flex-row items-center mb-2.5">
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
            className="p-1.5 -ml-1.5 mr-1"
          >
            <Ionicons name="chevron-back" size={22} color={Colors.text} />
          </Pressable>
          <View className="flex-1">
            <Text className="text-sm font-bold text-text">
              {Strings.mock.question} {currentIdx + 1} {Strings.mock.of}{' '}
              {questions.length}
            </Text>
            <Text className="text-xs text-muted" numberOfLines={1}>
              {q.unit}
            </Text>
          </View>
          {remainingMs !== null && (
            <View
              className="rounded-full px-3 py-1.5 flex-row items-center"
              style={{
                backgroundColor: timerCritical ? '#FEE2E2' : '#4F46E515',
              }}
            >
              <Ionicons
                name="time-outline"
                size={14}
                color={timerCritical ? Colors.error : Colors.primary}
              />
              <Text
                className="ml-1 text-xs font-bold"
                style={{
                  color: timerCritical ? Colors.error : Colors.primary,
                }}
              >
                {fmtTime(remainingMs)}
              </Text>
            </View>
          )}
        </View>
        {/* Progress bar */}
        <View
          className="rounded-full"
          style={{ height: 4, backgroundColor: '#E2E8F0' }}
        >
          <View
            className="rounded-full"
            style={{
              height: 4,
              width: `${progressPct}%`,
              backgroundColor: Colors.primary,
            }}
          />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Question card */}
        <View className="bg-card border border-border rounded-3xl p-5 mb-5">
          <View className="flex-row items-center mb-3">
            <View
              className="rounded-full px-2.5 py-0.5"
              style={{ backgroundColor: '#4F46E515' }}
            >
              <Text
                className="text-xs font-bold"
                style={{ color: Colors.primary }}
              >
                Q{currentIdx + 1}
              </Text>
            </View>
            <View className="flex-1" />
            {selected && (
              <Pressable
                onPress={() => setAnswerStore(q.template_id, null)}
                accessibilityLabel={Strings.mock.clearAnswer}
                className="flex-row items-center"
              >
                <Ionicons
                  name="close-circle-outline"
                  size={16}
                  color={Colors.muted}
                />
                <Text className="text-xs text-muted ml-1">
                  {Strings.mock.clearAnswer}
                </Text>
              </Pressable>
            )}
          </View>
          <Text className="text-base text-text leading-6 mb-4" style={{ fontWeight: '500' }}>
            {q.statement}
          </Text>
        </View>

        {/* Options */}
        {q.options.map((opt, idx) => {
          const lbl = LABELS[idx] ?? (opt.label as MockAnswerLabel);
          return (
            <OptionRow
              key={lbl}
              label={lbl}
              text={opt.value}
              selected={selected === lbl}
              onPress={() => setAnswerStore(q.template_id, lbl)}
            />
          );
        })}
      </ScrollView>

      {/* Sticky bottom action bar */}
      <View
        className="bg-card border-t border-border"
        style={{
          paddingHorizontal: 12,
          paddingTop: 10,
          paddingBottom: 12,
          shadowColor: '#0F172A',
          shadowOpacity: 0.06,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -6 },
          elevation: 8,
        }}
      >
        <View className="flex-row items-center gap-2">
          <Pressable
            onPress={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            disabled={currentIdx === 0}
            accessibilityLabel={Strings.mock.prev}
            className="rounded-2xl items-center justify-center"
            style={{
              width: 50,
              height: 50,
              opacity: currentIdx === 0 ? 0.35 : 1,
              backgroundColor: '#F1F5F9',
            }}
          >
            <Ionicons name="chevron-back" size={22} color={Colors.text} />
          </Pressable>

          <Pressable
            onPress={() => setPaletteOpen(true)}
            accessibilityLabel="Open question palette"
            className="rounded-2xl items-center justify-center flex-row px-3"
            style={{
              height: 50,
              backgroundColor: '#F1F5F9',
            }}
          >
            <Ionicons name="grid-outline" size={18} color={Colors.text} />
            <Text className="ml-1.5 text-sm font-bold text-text">
              {answeredCount}/{questions.length}
            </Text>
          </Pressable>

          <View className="flex-1">
            {isLast ? (
              <Pressable
                onPress={onConfirmSubmit}
                disabled={submitMutation.isPending}
                accessibilityLabel={Strings.mock.submitPaper}
                className="rounded-2xl items-center justify-center"
                style={{
                  height: 50,
                  backgroundColor: Colors.primary,
                  opacity: submitMutation.isPending ? 0.7 : 1,
                }}
              >
                {submitMutation.isPending ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <View className="flex-row items-center">
                    <Text className="text-base font-bold text-white mr-1.5">
                      {Strings.mock.submitPaper}
                    </Text>
                    <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
                  </View>
                )}
              </Pressable>
            ) : (
              <Pressable
                onPress={() =>
                  setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
                }
                accessibilityLabel={Strings.mock.next}
                className="rounded-2xl items-center justify-center flex-row"
                style={{ height: 50, backgroundColor: Colors.primary }}
              >
                <Text className="text-base font-bold text-white mr-1.5">
                  {Strings.mock.next}
                </Text>
                <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
              </Pressable>
            )}
          </View>
        </View>
      </View>

      <QuestionPalette
        visible={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        questions={questions}
        answers={answers}
        currentIdx={currentIdx}
        onJump={setCurrentIdx}
      />
    </SafeAreaView>
  );
}
