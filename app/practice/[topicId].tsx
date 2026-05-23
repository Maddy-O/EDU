import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator, Alert } from 'react-native';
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
  const s = totalSeconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function OptionButton({
  option, index, selected, answerState, correctId, onPress,
}: {
  option: QuestionOption;
  index: number;
  selected: boolean;
  answerState: AnswerState;
  correctId: string;
  onPress: () => void;
}) {
  const answered = answerState !== 'unanswered';
  const isCorrect = option.id === correctId;

  let borderClass = 'border-border';
  let bgClass = 'bg-card';
  let textClass = 'text-text';
  let letterBg = 'bg-bg';
  let letterText = 'text-muted';

  if (answered) {
    if (isCorrect) {
      borderClass = 'border-success'; bgClass = 'bg-success/10';
      textClass = 'text-text font-semibold';
      letterBg = 'bg-success'; letterText = 'text-white';
    } else if (selected) {
      borderClass = 'border-error'; bgClass = 'bg-error/10';
      textClass = 'text-text';
      letterBg = 'bg-error'; letterText = 'text-white';
    }
  } else if (selected) {
    borderClass = 'border-primary'; bgClass = 'bg-primary/10';
    textClass = 'text-text font-semibold';
    letterBg = 'bg-primary'; letterText = 'text-white';
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={answered}
      accessibilityLabel={option.text}
      className={`border-2 rounded-2xl px-3 py-3 mb-3 flex-row items-center ${borderClass} ${bgClass}`}
    >
      <View className={`w-8 h-8 rounded-full items-center justify-center mr-3 ${letterBg}`}>
        <Text className={`text-sm font-bold ${letterText}`}>
          {String.fromCharCode(65 + index)}
        </Text>
      </View>
      <Text className={`text-base flex-1 leading-5 ${textClass}`}>{option.text}</Text>
      {answered && isCorrect && (
        <Ionicons name="checkmark-circle" size={20} color={Colors.success} style={{ marginLeft: 8 }} />
      )}
      {answered && selected && !isCorrect && (
        <Ionicons name="close-circle" size={20} color={Colors.error} style={{ marginLeft: 8 }} />
      )}
    </Pressable>
  );
}

function VerdictPanel({
  answerState, question,
}: {
  answerState: AnswerState;
  question: Question;
}) {
  const isCorrect = answerState === 'correct';
  const accent = isCorrect ? Colors.success : Colors.error;
  const correctText = question.options.find((o) => o.id === question.correct_option_id)?.text;
  const headerLabel = isCorrect ? Strings.practice.correct : Strings.practice.incorrect;

  return (
    <View
      className="rounded-2xl p-4 mt-2 mb-3 border"
      style={{
        backgroundColor: `${accent}10`,
        borderColor: `${accent}40`,
      }}
    >
      <View className="flex-row items-center mb-2">
        <Ionicons
          name={isCorrect ? 'checkmark-circle' : 'close-circle'}
          size={22}
          color={accent}
        />
        <Text className="text-base font-bold ml-2" style={{ color: accent }}>
          {headerLabel}
        </Text>
      </View>

      {!isCorrect && correctText ? (
        <View className="bg-card border border-border rounded-xl px-3 py-2 mb-3">
          <Text className="text-xs font-semibold text-muted uppercase tracking-wide mb-1">
            Correct answer
          </Text>
          <Text className="text-sm text-text leading-5">{correctText}</Text>
        </View>
      ) : null}

      {question.explanation ? (
        <View>
          <Text className="text-xs font-semibold text-muted uppercase tracking-wide mb-1">
            {Strings.practice.explanation}
          </Text>
          <Text className="text-sm text-text leading-5">{question.explanation}</Text>
        </View>
      ) : null}
    </View>
  );
}

export default function QuestionScreen() {
  const params = useLocalSearchParams<{
    topicId: string;
    mode: PracticeMode;
    setIndex?: string;
  }>();
  const topicId = params.topicId;
  const mode = params.mode ?? 'foundation';
  const currentSet = params.setIndex ? Number(params.setIndex) : undefined;
  const { data: questions, isLoading, isError, error } = useQuestions(
    topicId,
    mode,
    true,
    currentSet,
  );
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
  const pauseStartRef = useRef<number | null>(null);

  const question = questions?.[index];
  const total = questions?.length ?? 0;
  const isLast = index === total - 1;
  const progress = total > 0 ? (index + 1) / total : 0;

  useEffect(() => {
    if (!questions?.length) return;
    const id = setInterval(() => {
      if (paused) return;
      const now = Date.now();
      setElapsed(Math.floor((accumulatedRef.current + (now - startedAtRef.current)) / 1000));
    }, 500);
    return () => clearInterval(id);
  }, [questions, paused]);

  const togglePause = () => {
    if (paused) {
      startedAtRef.current = Date.now();
      pauseStartRef.current = null;
      setPaused(false);
    } else {
      const now = Date.now();
      accumulatedRef.current += now - startedAtRef.current;
      pauseStartRef.current = now;
      setPaused(true);
    }
  };

  const totalElapsedMs = useMemo(() => {
    return paused
      ? accumulatedRef.current
      : accumulatedRef.current + (Date.now() - startedAtRef.current);
  }, [elapsed, paused]);

  const handleSelect = (optionId: string) => {
    if (answerState !== 'unanswered' || paused) return;
    setSelected(optionId);
    const correct = optionId === question?.correct_option_id;
    setAnswerState(correct ? 'correct' : 'incorrect');
    if (correct) setScore((s) => s + 1);
    if (question) {
      answersRef.current.push({ question_id: question.id, selected_option_id: optionId });
    }
  };

  const finishSession = async () => {
    const finalSeconds = Math.floor(
      (paused
        ? accumulatedRef.current
        : accumulatedRef.current + (Date.now() - startedAtRef.current)) / 1000,
    );
    // Default unlock state: server is the source of truth. If submission fails
    // we treat the set as not-unlocked (forces a retry) — better than a false
    // positive that lets the student skip ahead.
    let setUnlocked: boolean | undefined;
    try {
      const result = await submitMutation.mutateAsync({
        topic_id: topicId,
        mode,
        answers: answersRef.current,
        set_index: currentSet,
      });
      if (currentSet !== undefined) {
        setUnlocked = !!result?.set_unlocked;
      }
    } catch {
      if (currentSet !== undefined) setUnlocked = false;
    }
    router.replace({
      pathname: '/practice/results',
      params: {
        score: String(score),
        total: String(total),
        mode,
        topicId,
        seconds: String(finalSeconds),
        setIndex: currentSet !== undefined ? String(currentSet) : undefined,
        setUnlocked:
          setUnlocked === undefined ? undefined : setUnlocked ? '1' : '0',
      },
    });
  };

  const handleNext = () => {
    if (isLast) {
      finishSession();
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setAnswerState('unanswered');
  };

  const handleQuit = () => {
    Alert.alert(
      'Quit session?',
      'Your progress on this session will not be saved.',
      [
        { text: 'Keep practicing', style: 'cancel' },
        { text: 'Quit', style: 'destructive', onPress: () => router.back() },
      ],
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text className="text-sm text-muted mt-3">Loading questions…</Text>
      </SafeAreaView>
    );
  }

  if (isError || !questions?.length) {
    const rawPayload = getLastRawPayload(
      `questions:${topicId}:${mode}:${currentSet ?? 'all'}`,
    );
    return (
      <SafeAreaView className="flex-1 bg-bg">
        <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 60 }}>
          <View className="items-center mb-4">
            <Ionicons name="alert-circle-outline" size={48} color={Colors.muted} />
            <Text className="text-base font-semibold text-text mt-4 mb-2">
              {Strings.common.error}
            </Text>
            <Text className="text-sm text-muted text-center">
              {(error as Error)?.message ?? 'No questions found'}
            </Text>
          </View>

          <View className="bg-card border border-border rounded-2xl p-3 mb-4">
            <Text className="text-[10px] font-semibold text-muted uppercase tracking-wide mb-1">
              Request
            </Text>
            <Text className="text-xs font-mono text-text mb-3" selectable>
              GET /practice/questions?topic_id={topicId}&mode={mode}
              {currentSet ? `&set_index=${currentSet}` : ''}
            </Text>
            <Text className="text-[10px] font-semibold text-muted uppercase tracking-wide mb-1">
              Raw API response
            </Text>
            <Text className="text-xs font-mono text-text" selectable>
              {rawPayload === undefined
                ? '(no response captured)'
                : JSON.stringify(rawPayload, null, 2)}
            </Text>
          </View>

          <Pressable
            onPress={() => router.back()}
            accessibilityLabel={Strings.common.back}
            className="bg-primary px-6 py-3 rounded-2xl items-center"
          >
            <Text className="text-white font-semibold">{Strings.common.back}</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const isSubmitting = submitMutation.isPending;
  const answered = answerState !== 'unanswered';
  const timerLow = totalElapsedMs > 1000 * 60 * 10;

  return (
    <SafeAreaView className="flex-1 bg-bg">
      {/* Header */}
      <View className="px-4 pt-2 pb-3 flex-row items-center gap-2">
        <Pressable
          onPress={handleQuit}
          accessibilityLabel="Quit session"
          className="w-9 h-9 rounded-full bg-card border border-border items-center justify-center"
        >
          <Ionicons name="close" size={18} color={Colors.text} />
        </Pressable>

        <View className="flex-1 flex-row items-center justify-center gap-2">
          <Text className="text-sm font-semibold text-text">
            {index + 1}<Text className="text-muted font-normal"> / {total}</Text>
          </Text>
          <View className="w-1 h-1 rounded-full bg-muted/50" />
          <View className="bg-primary/10 px-2.5 py-0.5 rounded-full">
            <Text className="text-xs font-semibold text-primary capitalize">
              {currentSet ? `${Strings.practice.setNumber} ${currentSet}` : mode}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={togglePause}
          accessibilityLabel={paused ? 'Resume timer' : 'Pause timer'}
          className={`flex-row items-center px-3 h-9 rounded-full border ${
            paused ? 'bg-warning/10 border-warning/40' : 'bg-card border-border'
          }`}
        >
          <Ionicons
            name={paused ? 'play' : 'time-outline'}
            size={14}
            color={paused ? Colors.warning : (timerLow ? Colors.error : Colors.text)}
          />
          <Text
            className="text-xs font-bold ml-1.5"
            style={{ color: paused ? Colors.warning : (timerLow ? Colors.error : Colors.text) }}
          >
            {formatTime(elapsed)}
          </Text>
        </Pressable>
      </View>

      {/* Progress bar */}
      <View className="mx-4 h-1.5 bg-border rounded-full mb-5 overflow-hidden">
        <View className="h-full bg-primary rounded-full" style={{ width: `${progress * 100}%` }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Question card */}
        <View className="bg-card border border-border rounded-3xl p-5 mb-5">
          <Text className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">
            Question {index + 1}
          </Text>
          <Text className="text-lg font-semibold text-text leading-7">{question?.text}</Text>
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

        {answered && question ? (
          <VerdictPanel answerState={answerState} question={question} />
        ) : null}
      </ScrollView>

      {/* Sticky bottom action bar */}
      {answered && (
        <View className="absolute bottom-0 left-0 right-0 bg-card border-t border-border px-4 pt-3 pb-6">
          <Pressable
            onPress={handleNext}
            disabled={isSubmitting}
            accessibilityLabel={isLast ? Strings.practice.finish : Strings.practice.next}
            className="bg-primary rounded-2xl py-4 flex-row items-center justify-center"
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <>
                <Text className="text-white font-bold text-base mr-2">
                  {isLast ? Strings.practice.finish : Strings.practice.next}
                </Text>
                <Ionicons
                  name={isLast ? 'flag' : 'arrow-forward'}
                  size={18}
                  color="white"
                />
              </>
            )}
          </Pressable>
        </View>
      )}

      {paused && !answered && (
        <View className="absolute bottom-0 left-0 right-0 bg-warning/10 border-t border-warning/40 px-4 py-4 flex-row items-center">
          <Ionicons name="pause-circle" size={20} color={Colors.warning} />
          <Text className="text-sm font-semibold text-warning ml-2 flex-1">
            Paused — tap timer to resume
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}
