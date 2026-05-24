import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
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

function SectionBar({
  unit,
  attempted,
  correct,
  totalInUnit,
}: {
  unit: string;
  attempted: number;
  correct: number;
  totalInUnit: number;
}) {
  const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
  const fillPct = totalInUnit > 0 ? Math.round((correct / totalInUnit) * 100) : 0;
  return (
    <View className="mb-3">
      <View className="flex-row items-center justify-between mb-1.5">
        <Text className="text-sm font-semibold text-text">{unit}</Text>
        <Text className="text-xs text-muted">
          {correct}/{totalInUnit} · {accuracy}% accuracy
        </Text>
      </View>
      <View
        className="rounded-full overflow-hidden"
        style={{ height: 8, backgroundColor: '#F1F5F9' }}
      >
        <View
          className="rounded-full"
          style={{
            height: 8,
            width: `${fillPct}%`,
            backgroundColor: pctColor(fillPct),
          }}
        />
      </View>
    </View>
  );
}

function ReviewItem({
  q,
  idx,
}: {
  q: MockResultQuestion;
  idx: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const correct = q.is_correct === true;
  const skipped = !q.your_label;
  const accent = skipped ? Colors.muted : correct ? Colors.success : Colors.error;
  const labelBg = skipped ? '#F1F5F9' : correct ? '#10B98115' : '#EF444415';

  return (
    <Pressable
      onPress={() => setExpanded((v) => !v)}
      accessibilityLabel={`Question ${idx + 1}`}
      className="bg-card border border-border rounded-2xl px-4 py-3 mb-3"
    >
      <View className="flex-row items-start">
        <View
          className="rounded-full px-2 py-1 mr-3"
          style={{ backgroundColor: labelBg }}
        >
          <Text className="text-xs font-bold" style={{ color: accent }}>
            Q{idx + 1}
          </Text>
        </View>
        <View className="flex-1">
          <Text className="text-sm text-text leading-5" numberOfLines={expanded ? 0 : 2}>
            {q.statement}
          </Text>
          <Text className="text-xs text-muted mt-1">{q.unit}</Text>
        </View>
        <Ionicons
          name={
            skipped
              ? 'remove-circle-outline'
              : correct
                ? 'checkmark-circle'
                : 'close-circle'
          }
          size={22}
          color={accent}
          style={{ marginLeft: 8 }}
        />
      </View>
      {expanded && (
        <View className="mt-3 pt-3 border-t border-border">
          {q.options.map((opt) => {
            const lbl = opt.label;
            const isCorrect = lbl === q.correct_label;
            const isYours = lbl === q.your_label;
            const borderColor = isCorrect
              ? Colors.success
              : isYours
                ? Colors.error
                : Colors.border;
            const bg = isCorrect ? '#10B98115' : isYours ? '#EF444415' : 'transparent';
            return (
              <View
                key={lbl}
                className="rounded-xl px-3 py-2 mb-2 flex-row items-center"
                style={{
                  borderWidth: 2,
                  borderColor,
                  backgroundColor: bg,
                }}
              >
                <View
                  className="w-7 h-7 rounded-full items-center justify-center mr-2"
                  style={{
                    backgroundColor: isCorrect
                      ? Colors.success
                      : isYours
                        ? Colors.error
                        : '#F1F5F9',
                  }}
                >
                  <Text
                    className="text-xs font-bold"
                    style={{
                      color: isCorrect || isYours ? '#FFFFFF' : Colors.muted,
                    }}
                  >
                    {lbl}
                  </Text>
                </View>
                <Text className="text-sm flex-1 text-text">{opt.value}</Text>
                {isCorrect && (
                  <Text
                    className="text-xs font-semibold ml-1"
                    style={{ color: Colors.success }}
                  >
                    {Strings.mock.correctAnswer}
                  </Text>
                )}
                {isYours && !isCorrect && (
                  <Text
                    className="text-xs font-semibold ml-1"
                    style={{ color: Colors.error }}
                  >
                    {Strings.mock.yourAnswer}
                  </Text>
                )}
              </View>
            );
          })}
          {skipped && (
            <View
              className="rounded-xl px-3 py-2 mb-2"
              style={{ backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: Colors.border }}
            >
              <Text className="text-xs text-muted">{Strings.mock.youSkipped}</Text>
            </View>
          )}
          {q.solution ? (
            <View
              className="rounded-xl p-3 mt-1"
              style={{ backgroundColor: '#4F46E508' }}
            >
              <Text
                className="text-xs font-semibold mb-1"
                style={{ color: Colors.primary }}
              >
                {Strings.mock.solution}
              </Text>
              <Text className="text-sm text-text leading-5">{q.solution}</Text>
            </View>
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

export default function MockResultScreen() {
  const { testId } = useLocalSearchParams<{ testId: string }>();
  const { data, isLoading, isError, error, refetch } = useMockResult(testId);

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

  const totalsByUnit: Record<string, number> = {};
  for (const q of data.questions) {
    totalsByUnit[q.unit] = (totalsByUnit[q.unit] ?? 0) + 1;
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center mt-2 mb-3">
          <Pressable
            onPress={() => router.replace({ pathname: '/(tabs)/mock' })}
            accessibilityLabel={Strings.mock.backToList}
            className="p-1.5 -ml-1.5 mr-1"
          >
            <Ionicons name="chevron-back" size={22} color={Colors.text} />
          </Pressable>
          <Text className="text-base font-semibold text-text">
            {Strings.mock.backToList}
          </Text>
        </View>

        <LinearGradient
          colors={['#4F46E5', '#818CF8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 24, padding: 22, marginBottom: 16 }}
        >
          <Text className="text-white/85 text-xs font-semibold uppercase tracking-wide">
            {Strings.mock.resultTitle}
          </Text>
          <View className="flex-row items-end mt-2 mb-3">
            <Text className="text-white text-6xl font-extrabold leading-[60px]">
              {data.score}
            </Text>
            <Text className="text-white/85 text-xl font-semibold mb-2.5 ml-1">
              / {data.total}
            </Text>
          </View>
          <View className="flex-row gap-2">
            <View className="bg-white/20 rounded-full px-3 py-1.5 flex-row items-center">
              <Ionicons name="checkmark-circle" size={14} color="#FFFFFF" />
              <Text className="text-white text-xs font-semibold ml-1">
                {Math.round(data.percent)}% {Strings.mock.percent.toLowerCase()}
              </Text>
            </View>
            <View className="bg-white/20 rounded-full px-3 py-1.5">
              <Text className="text-white text-xs font-semibold">
                {data.total - data.score} {Strings.mock.incorrect.toLowerCase()}
              </Text>
            </View>
          </View>
        </LinearGradient>

        {data.by_unit.length > 0 && (
          <View className="bg-card border border-border rounded-3xl p-5 mb-4">
            <Text className="text-sm font-bold text-muted uppercase tracking-wide mb-3">
              {Strings.mock.sectionScore}
            </Text>
            {data.by_unit.map((u) => (
              <SectionBar
                key={u.unit}
                unit={u.unit}
                attempted={u.attempted}
                correct={u.correct}
                totalInUnit={totalsByUnit[u.unit] ?? 0}
              />
            ))}
          </View>
        )}

        <View className="flex-row items-center mb-3">
          <Ionicons name="list-outline" size={18} color={Colors.text} />
          <Text className="text-base font-bold text-text ml-2">
            {Strings.mock.reviewPaper}
          </Text>
          <View className="flex-1" />
          <Text className="text-xs text-muted">Tap any item to expand</Text>
        </View>

        {data.questions.map((q, i) => (
          <ReviewItem key={q.template_id} q={q} idx={i} />
        ))}

        <Pressable
          onPress={() => router.replace({ pathname: '/(tabs)/mock' })}
          accessibilityLabel={Strings.mock.backToList}
          className="rounded-2xl py-3.5 items-center mt-3"
          style={{ borderWidth: 2, borderColor: Colors.primary }}
        >
          <Text
            className="font-bold text-base"
            style={{ color: Colors.primary }}
          >
            {Strings.mock.backToList}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
