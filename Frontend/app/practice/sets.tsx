import React, { useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import { useSets } from '@/hooks/usePractice';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';
import { PracticeMode } from '@/types';

type SetStatus = 'done' | 'current' | 'locked';

function SetRow({ index, status, setSize, unlockPct, onPress }: {
  index: number; status: SetStatus; setSize: number; unlockPct: number; onPress: () => void;
}) {
  const isDone = status === 'done';
  const isCurrent = status === 'current';
  const isLocked = status === 'locked';

  const iconName: keyof typeof Ionicons.glyphMap = isDone ? 'checkmark-circle' : isCurrent ? 'play-circle' : 'lock-closed';
  const iconColor = isDone ? Colors.success : isCurrent ? Colors.primary : Colors.muted;
  const borderColor = isCurrent ? Colors.primary : isDone ? `${Colors.success}40` : 'rgba(255,255,255,0.08)';
  const bgColor = isCurrent ? `${Colors.primaryContainer}10` : isDone ? `${Colors.success}0A` : Colors.card;

  return (
    <Pressable
      onPress={isLocked ? undefined : onPress}
      disabled={isLocked}
      accessibilityLabel={`${Strings.practice.setNumber} ${index}`}
      accessibilityState={{ disabled: isLocked }}
      style={[s.setRow, { borderColor, backgroundColor: bgColor }, isLocked && { opacity: 0.55 }]}
    >
      <View style={[
        s.setIconWrap,
        { backgroundColor: isCurrent ? `${Colors.primaryContainer}1A` : isDone ? `${Colors.success}1A` : Colors.surfaceContainerHigh },
      ]}>
        <Ionicons name={iconName} size={22} color={iconColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[s.setLabel, isCurrent && { color: Colors.primary }]}>
          {Strings.practice.setNumber} {index}
        </Text>
        <Text style={s.setDesc}>
          {isLocked
            ? Strings.practice.setLockedDesc
            : isDone
              ? `${setSize} questions · ${Strings.practice.setCompleted}`
              : `${setSize} questions · score ≥${unlockPct}% to unlock next`}
        </Text>
      </View>
      {!isLocked && <Ionicons name="chevron-forward" size={16} color={isCurrent ? Colors.primary : Colors.outlineVariant} />}
    </Pressable>
  );
}

export default function SetsScreen() {
  const params = useLocalSearchParams<{ topicId: string; topicName?: string; chapter?: string; subject?: string }>();
  const topicId = params.topicId;
  const topicName = params.topicName ?? 'Practice';

  const [mode, setMode] = useState<PracticeMode>('foundation');
  const { data, isLoading, isError, error, refetch } = useSets(topicId, mode);
  const queryClient = useQueryClient();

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

  const sets = useMemo(() => Array.from({ length: totalSets }, (_, i) => {
    const index = i + 1;
    if (index <= setsCompleted) return { index, status: 'done' as SetStatus };
    if (index === currentSet) return { index, status: 'current' as SetStatus };
    return { index, status: 'locked' as SetStatus };
  }), [totalSets, setsCompleted, currentSet]);

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={Colors.primaryContainer} />
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
        <Ionicons name="alert-circle-outline" size={48} color={Colors.outlineVariant} />
        <Text style={s.errorTitle}>{Strings.common.error}</Text>
        <Text style={s.errorMsg}>{(error as Error)?.message}</Text>
        <Pressable onPress={() => refetch()} accessibilityLabel={Strings.common.retry} style={s.retryBtn}>
          <Text style={s.retryText}>{Strings.common.retry}</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      {/* Header */}
      <View style={s.header}>
        <Pressable onPress={() => router.back()} accessibilityLabel="Go back" style={s.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </Pressable>
        <Text style={s.headerTitle} numberOfLines={2}>{topicName}</Text>
      </View>

      {/* Mode toggle */}
      <View style={s.modeToggle}>
        <Pressable
          onPress={() => setMode('foundation')}
          accessibilityLabel={Strings.practice.foundation}
          style={[s.modePill, mode === 'foundation' && s.modePillActive]}
        >
          <Text style={[s.modePillText, mode === 'foundation' && s.modePillTextActive]}>
            {Strings.practice.foundation}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setMode('competitive')}
          accessibilityLabel={Strings.practice.competitive}
          style={[s.modePill, mode === 'competitive' && s.modePillWarning]}
        >
          <Text style={[s.modePillText, mode === 'competitive' && s.modePillTextActive]}>
            {Strings.practice.competitive}
          </Text>
        </Pressable>
      </View>

      {/* Progress card */}
      {totalSets > 0 && (
        <View style={s.progressCard}>
          <View style={s.progressRow}>
            <Text style={s.progressText}>{setsCompleted} / {totalSets} {Strings.practice.setProgress}</Text>
            <Text style={s.progressTotal}>{totalSets * setSize} questions</Text>
          </View>
          <View style={s.progressTrack}>
            <View style={[s.progressFill, { width: `${progressPct * 100}%` as any }]} />
          </View>
          <View style={s.progressHint}>
            <Ionicons name="information-circle-outline" size={13} color={Colors.muted} />
            <Text style={s.progressHintText}>Score at least {unlockPct}% on a set to unlock the next one.</Text>
          </View>
        </View>
      )}

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {allDone && (
          <View style={s.allDoneCard}>
            <Ionicons name="trophy" size={26} color={Colors.success} />
            <View style={{ flex: 1 }}>
              <Text style={s.allDoneTitle}>{Strings.practice.allSetsDone}</Text>
              <Text style={s.allDoneDesc}>{Strings.practice.allSetsDoneDesc}</Text>
            </View>
          </View>
        )}

        {totalSets === 0 && (
          <View style={s.emptyCard}>
            <Ionicons name="layers-outline" size={40} color={Colors.outlineVariant} />
            <Text style={s.emptyTitle}>{Strings.practice.noSets}</Text>
            <Text style={s.emptyDesc}>{Strings.practice.noSetsDesc}</Text>
          </View>
        )}

        {sets.map((set) => (
          <SetRow
            key={set.index}
            index={set.index}
            status={set.status}
            setSize={setSize}
            unlockPct={unlockPct}
            onPress={() => router.push({ pathname: '/practice/[topicId]', params: { topicId, mode, setIndex: String(set.index) } })}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12 },
  backBtn: { marginRight: 14 },
  headerTitle: { flex: 1, fontSize: 16, color: Colors.text, fontFamily: 'Inter_600SemiBold', letterSpacing: -0.2 },
  modeToggle: {
    flexDirection: 'row', marginHorizontal: 20, marginBottom: 12,
    backgroundColor: Colors.card, borderRadius: 14, padding: 4,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
  },
  modePill: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  modePillActive: { backgroundColor: Colors.primaryContainer },
  modePillWarning: { backgroundColor: '#F59E0B' },
  modePillText: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_600SemiBold' },
  modePillTextActive: { color: '#fff' },
  progressCard: {
    marginHorizontal: 20, marginBottom: 16,
    backgroundColor: Colors.card, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  progressRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  progressText: { fontSize: 13, color: Colors.text, fontFamily: 'Inter_600SemiBold' },
  progressTotal: { fontSize: 11, color: Colors.muted, fontFamily: 'Inter_400Regular' },
  progressTrack: { height: 6, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 999, overflow: 'hidden', marginBottom: 10 },
  progressFill: { height: 6, backgroundColor: Colors.primaryContainer, borderRadius: 999 },
  progressHint: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  progressHintText: { fontSize: 11, color: Colors.muted, fontFamily: 'Inter_400Regular', flex: 1 },
  setRow: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 16, paddingHorizontal: 14, paddingVertical: 14,
    marginBottom: 10, borderWidth: 1,
  },
  setIconWrap: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  setLabel: { fontSize: 14, color: Colors.text, fontFamily: 'Inter_600SemiBold', marginBottom: 3 },
  setDesc: { fontSize: 11, color: Colors.muted, fontFamily: 'Inter_400Regular' },
  allDoneCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: `${Colors.success}10`, borderRadius: 16,
    padding: 16, marginBottom: 14,
    borderWidth: 1, borderColor: `${Colors.success}40`,
  },
  allDoneTitle: { fontSize: 14, color: Colors.success, fontFamily: 'Inter_600SemiBold', marginBottom: 2 },
  allDoneDesc: { fontSize: 11, color: Colors.muted, fontFamily: 'Inter_400Regular' },
  emptyCard: { backgroundColor: Colors.card, borderRadius: 18, padding: 32, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  emptyTitle: { fontSize: 15, color: Colors.text, fontFamily: 'Inter_600SemiBold', marginTop: 14, marginBottom: 6 },
  emptyDesc: { fontSize: 12, color: Colors.muted, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  errorTitle: { fontSize: 16, color: Colors.text, fontFamily: 'Inter_600SemiBold', marginTop: 16, marginBottom: 6 },
  errorMsg: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  retryBtn: { marginTop: 20, backgroundColor: Colors.primaryContainer, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  retryText: { color: '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 14 },
});
