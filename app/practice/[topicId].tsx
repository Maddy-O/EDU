import React, { useState, useRef } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuestions, useSubmitPractice } from '@/hooks/usePractice';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';
import { PracticeMode, QuestionOption, SubmitAnswer } from '@/types';

type AnswerState = 'unanswered' | 'correct' | 'incorrect';

function OptionButton({
  option, selected, answerState, correctId, onPress,
}: {
  option: QuestionOption;
  selected: boolean;
  answerState: AnswerState;
  correctId: string;
  onPress: () => void;
}) {
  const answered = answerState !== 'unanswered';
  const isCorrect = option.id === correctId;

  let style = 'border-border bg-card';
  let textStyle = 'text-text';

  if (answered) {
    if (isCorrect) { style = 'border-success bg-success/10'; textStyle = 'text-success font-semibold'; }
    else if (selected) { style = 'border-error bg-error/10'; textStyle = 'text-error'; }
  } else if (selected) {
    style = 'border-primary bg-primary/10'; textStyle = 'text-primary font-semibold';
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={answered}
      accessibilityLabel={option.text}
      className={`border-2 rounded-2xl px-4 py-3 mb-3 flex-row items-center ${style}`}
    >
      {answered && isCorrect && (
        <Ionicons name="checkmark-circle" size={18} color={Colors.success} style={{ marginRight: 8 }} />
      )}
      {answered && selected && !isCorrect && (
        <Ionicons name="close-circle" size={18} color={Colors.error} style={{ marginRight: 8 }} />
      )}
      <Text className={`text-base flex-1 ${textStyle}`}>{option.text}</Text>
    </Pressable>
  );
}

export default function QuestionScreen() {
  const { topicId, mode } = useLocalSearchParams<{ topicId: string; mode: PracticeMode }>();
  const { data: questions, isLoading, isError, error } = useQuestions(topicId, mode ?? 'foundation', true);
  const submitMutation = useSubmitPractice();

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [answerState, setAnswerState] = useState<AnswerState>('unanswered');
  const answersRef = useRef<SubmitAnswer[]>([]);

  const question = questions?.[index];
  const total = questions?.length ?? 0;
  const isLast = index === total - 1;
  const progress = total > 0 ? (index + 1) / total : 0;

  const handleSelect = (optionId: string) => {
    if (answerState !== 'unanswered') return;
    setSelected(optionId);
    const correct = optionId === question?.correct_option_id;
    setAnswerState(correct ? 'correct' : 'incorrect');
    if (correct) setScore((s) => s + 1);
    if (question) {
      answersRef.current.push({ question_id: question.id, selected_option_id: optionId });
    }
  };

  const handleNext = async () => {
    if (isLast) {
      try {
        await submitMutation.mutateAsync({
          topic_id: topicId,
          mode: mode ?? 'foundation',
          answers: answersRef.current,
        });
      } catch {
        // silently continue — results still show with local score
      }
      router.replace({
        pathname: '/practice/results',
        params: { score: String(score), total: String(total), mode, topicId },
      });
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setAnswerState('unanswered');
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator size="large" color={Colors.primary} />
      </SafeAreaView>
    );
  }

  if (isError || !questions?.length) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center px-8">
        <Ionicons name="alert-circle-outline" size={48} color={Colors.muted} />
        <Text className="text-base font-semibold text-text mt-4 mb-2">{Strings.common.error}</Text>
        <Text className="text-sm text-muted text-center">
          {(error as Error)?.message ?? 'No questions found'}
        </Text>
        <Pressable
          onPress={() => router.back()}
          accessibilityLabel={Strings.common.back}
          className="mt-6 bg-primary px-6 py-3 rounded-2xl"
        >
          <Text className="text-white font-semibold">{Strings.common.back}</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const isSubmitting = submitMutation.isPending;

  return (
    <SafeAreaView className="flex-1 bg-bg">
      {/* Header */}
      <View className="flex-row items-center px-4 pt-2 pb-3">
        <Pressable onPress={() => router.back()} accessibilityLabel="Go back" className="mr-3">
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </Pressable>
        <Text className="text-sm text-muted flex-1">
          {Strings.practice.question} {index + 1}/{total}
        </Text>
        <View className="bg-primary/10 px-3 py-1 rounded-full">
          <Text className="text-xs font-semibold text-primary capitalize">{mode}</Text>
        </View>
      </View>

      {/* Progress bar */}
      <View className="mx-4 h-1.5 bg-border rounded-full mb-5">
        <View className="h-full bg-primary rounded-full" style={{ width: `${progress * 100}%` }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="text-lg font-bold text-text mb-6 leading-7">{question?.text}</Text>

        {question?.options.map((opt) => (
          <OptionButton
            key={opt.id}
            option={opt}
            selected={selected === opt.id}
            answerState={answerState}
            correctId={question.correct_option_id}
            onPress={() => handleSelect(opt.id)}
          />
        ))}

        {/* Explanation */}
        {answerState !== 'unanswered' && question?.explanation ? (
          <View className="bg-card border border-border rounded-2xl p-4 mt-2 mb-4">
            <Text className="text-xs font-semibold text-muted mb-1 uppercase tracking-wide">
              {Strings.practice.explanation}
            </Text>
            <Text className="text-sm text-text leading-5">{question.explanation}</Text>
          </View>
        ) : null}

        {answerState !== 'unanswered' && (
          <Pressable
            onPress={handleNext}
            disabled={isSubmitting}
            accessibilityLabel={isLast ? Strings.practice.finish : Strings.practice.next}
            className="bg-primary rounded-2xl py-4 items-center mt-2"
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Text className="text-white font-bold text-base">
                {isLast ? Strings.practice.finish : Strings.practice.next}
              </Text>
            )}
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
