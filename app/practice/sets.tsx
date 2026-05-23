import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import { useSets } from '@/hooks/usePractice';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';
import { PracticeMode } from '@/types';

type SetStatus = 'done' | 'current' | 'locked';

interface SetRowProps {
  index: number;
  status: SetStatus;
  setSize: number;
  unlockPct: number;
  onPress: () => void;
}

function SetRow({ index, status, setSize, unlockPct, onPress }: SetRowProps) {
  const isDone = status === 'done';
  const isCurrent = status === 'current';
  const isLocked = status === 'locked';

  const borderClass = isCurrent
    ? 'border-primary'
    : isDone
      ? 'border-success/40'
      : 'border-border';
  const bgStyle = isCurrent
    ? { backgroundColor: '#0C8F5F10' }
    : isDone
      ? { backgroundColor: '#22C55E10' }
      : undefined;
  const iconName: keyof typeof Ionicons.glyphMap = isDone
    ? 'checkmark-circle'
    : isCurrent
      ? 'play-circle'
      : 'lock-closed';
  const iconColor = isDone
    ? Colors.success
    : isCurrent
      ? Colors.primary
      : Colors.muted;

  return (
    <Pressable
      onPress={isLocked ? undefined : onPress}
      disabled={isLocked}
      accessibilityLabel={`${Strings.practice.setNumber} ${index}`}
      accessibilityState={{ disabled: isLocked }}
      className={`border-2 rounded-2xl px-4 py-4 mb-3 flex-row items-center ${borderClass}`}
      style={bgStyle}
    >
      <View
        className="w-11 h-11 rounded-xl items-center justify-center mr-4"
        style={{
          backgroundColor: isCurrent
            ? '#0C8F5F1A'
            : isDone
              ? '#22C55E1A'
              : '#F3F4F6',
        }}
      >
        <Ionicons name={iconName} size={22} color={iconColor} />
      </View>
      <View className="flex-1">
        <Text className="text-base font-bold text-text">
          {Strings.practice.setNumber} {index}
        </Text>
        <Text className="text-xs text-muted mt-0.5">
          {isLocked
            ? Strings.practice.setLockedDesc
            : isDone
              ? `${setSize} questions · ${Strings.practice.setCompleted}`
              : `${setSize} questions · score ≥${unlockPct}% to unlock next`}
        </Text>
      </View>
      {isLocked ? null : (
        <Ionicons
          name="chevron-forward"
          size={18}
          color={isCurrent ? Colors.primary : Colors.muted}
        />
      )}
    </Pressable>
  );
}

export default function SetsScreen() {
  const params = useLocalSearchParams<{
    topicId: string;
    topicName?: string;
    chapter?: string;
    subject?: string;
  }>();
  const topicId = params.topicId;
  const topicName = params.topicName ?? 'Practice';

  const [mode, setMode] = useState<PracticeMode>('foundation');
  const { data, isLoading, isError, error, refetch } = useSets(topicId, mode);
  const queryClient = useQueryClient();

  // After returning from a finished session, refetch the latest progress.
  useFocusEffect(
    React.useCallback(() => {
      refetch();
      queryClient.invalidateQueries({ queryKey: ['questions', topicId, mode] });
      return undefined;
    }, [refetch, queryClient, topicId, mode]),
  );

  const totalSets = data?.total_sets ?? 0;
  const setsCompleted = data?.sets_completed ?? 0;
  const currentSet = data?.current_set ?? null;
  const setSize = data?.set_size ?? 5;
  const unlockPct = data?.unlock_threshold_pct ?? 80;
  const allDone = totalSets > 0 && currentSet === null;
  const progressPct = totalSets === 0 ? 0 : Math.min(setsCompleted / totalSets, 1);

  const sets = useMemo(() => {
    return Array.from({ length: totalSets }, (_, i) => {
      const index = i + 1;
      if (index <= setsCompleted) return { index, status: 'done' as SetStatus };
      if (index === currentSet) return { index, status: 'current' as SetStatus };
      return { index, status: 'locked' as SetStatus };
    });
  }, [totalSets, setsCompleted, currentSet]);

  const startSet = (setIndex: number) => {
    router.push({
      pathname: '/practice/[topicId]',
      params: { topicId, mode, setIndex: String(setIndex) },
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center">
        <ActivityIndicator size="large" color={Colors.primary} />
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center px-8">
        <Ionicons name="alert-circle-outline" size={48} color={Colors.muted} />
        <Text className="text-base font-semibold text-text mt-4 mb-2">
          {Strings.common.error}
        </Text>
        <Text className="text-sm text-muted text-center">{(error as Error)?.message}</Text>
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

  return (
    <SafeAreaView className="flex-1 bg-bg">
      {/* Header */}
      <View className="px-4 pt-2 pb-3">
        <View className="flex-row items-center mb-3">
          <Pressable
            onPress={() => router.back()}
            accessibilityLabel="Go back"
            className="mr-3"
          >
            <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </Pressable>
          <Text className="text-xl font-bold text-text flex-1" numberOfLines={2}>
            {topicName}
          </Text>
        </View>

        {/* Mode toggle */}
        <View className="flex-row bg-card border border-border rounded-full p-1">
          <Pressable
            onPress={() => setMode('foundation')}
            accessibilityLabel={Strings.practice.foundation}
            className={`flex-1 py-2 rounded-full items-center ${
              mode === 'foundation' ? 'bg-primary' : ''
            }`}
          >
            <Text
              className={`text-sm font-semibold ${
                mode === 'foundation' ? 'text-white' : 'text-muted'
              }`}
            >
              {Strings.practice.foundation}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setMode('competitive')}
            accessibilityLabel={Strings.practice.competitive}
            className={`flex-1 py-2 rounded-full items-center ${
              mode === 'competitive' ? 'bg-warning' : ''
            }`}
          >
            <Text
              className={`text-sm font-semibold ${
                mode === 'competitive' ? 'text-white' : 'text-muted'
              }`}
            >
              {Strings.practice.competitive}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Progress summary */}
      {totalSets > 0 ? (
        <View className="mx-4 bg-card border border-border rounded-2xl p-4 mb-4">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-sm font-semibold text-text">
              {setsCompleted} / {totalSets} {Strings.practice.setProgress}
            </Text>
            <Text className="text-xs text-muted">
              {totalSets * setSize} questions
            </Text>
          </View>
          <View className="h-2 bg-border rounded-full overflow-hidden">
            <View
              className="h-full bg-primary rounded-full"
              style={{ width: `${progressPct * 100}%` }}
            />
          </View>
          <View className="flex-row items-center mt-3">
            <Ionicons name="information-circle-outline" size={14} color={Colors.muted} />
            <Text className="text-[11px] text-muted ml-1">
              Score at least {unlockPct}% on a set to unlock the next one.
            </Text>
          </View>
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {totalSets === 0 ? (
          <View className="bg-card border border-border rounded-2xl p-8 items-center">
            <Ionicons name="layers-outline" size={40} color={Colors.muted} />
            <Text className="text-base font-semibold text-text mt-3">
              {Strings.practice.noSets}
            </Text>
            <Text className="text-sm text-muted mt-1 text-center">
              {Strings.practice.noSetsDesc}
            </Text>
          </View>
        ) : null}

        {allDone ? (
          <View className="bg-success/10 border border-success/40 rounded-2xl p-5 mb-4 flex-row items-center">
            <Ionicons name="trophy" size={28} color={Colors.success} />
            <View className="ml-3 flex-1">
              <Text className="text-base font-bold text-success">
                {Strings.practice.allSetsDone}
              </Text>
              <Text className="text-xs text-muted mt-0.5">
                {Strings.practice.allSetsDoneDesc}
              </Text>
            </View>
          </View>
        ) : null}

        {sets.map((s) => (
          <SetRow
            key={s.index}
            index={s.index}
            status={s.status}
            setSize={setSize}
            unlockPct={unlockPct}
            onPress={() => startSet(s.index)}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
