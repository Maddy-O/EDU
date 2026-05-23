import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';
import { PracticeMode } from '@/types';

function formatDuration(totalSeconds: number) {
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  if (m < 60) return s === 0 ? `${m}m` : `${m}m ${s}s`;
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
    <View
      className="flex-1 rounded-2xl px-3 py-4 items-center border"
      style={{ backgroundColor: `${tint}0F`, borderColor: `${tint}33` }}
    >
      <Ionicons name={icon} size={22} color={tint} />
      <Text className="text-xl font-bold text-text mt-1">{value}</Text>
      <Text className="text-xs text-muted mt-0.5">{label}</Text>
    </View>
  );
}

const UNLOCK_PCT = 80;

export default function ResultsScreen() {
  const {
    score,
    total,
    mode,
    topicId,
    seconds,
    setIndex,
    setUnlocked,
  } = useLocalSearchParams<{
    score: string;
    total: string;
    mode: PracticeMode;
    topicId: string;
    seconds?: string;
    setIndex?: string;
    setUnlocked?: string;
  }>();

  const s = Number(score);
  const t = Number(total);
  const sec = Number(seconds ?? 0);
  const pct = t > 0 ? Math.round((s / t) * 100) : 0;
  const avgSec = t > 0 ? Math.round(sec / t) : 0;
  const wrong = Math.max(0, t - s);
  const setIdx = setIndex ? Number(setIndex) : null;
  // setUnlocked is only present for set-mode sessions:
  //   '1' = passed threshold, next set unlocked
  //   '0' = set finished but threshold missed; student must retry
  //   undefined = not a set session (legacy / full-topic mode)
  const inSetMode = setIdx != null;
  const passedSet = inSetMode && setUnlocked === '1';
  const failedSet = inSetMode && setUnlocked === '0';

  const grade =
    pct >= 80 ? 'Excellent!' :
    pct >= 60 ? 'Good job!' :
    pct >= 40 ? 'Keep going!' : 'Needs work';
  const gradeColor =
    pct >= 80 ? Colors.success :
    pct >= 60 ? Colors.primary :
    pct >= 40 ? Colors.warning : Colors.error;
  const gradeIcon =
    pct >= 80 ? 'trophy' :
    pct >= 60 ? 'star' :
    pct >= 40 ? 'trending-up' : 'refresh';

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32, flexGrow: 1, justifyContent: 'center' }}
        showsVerticalScrollIndicator={false}
      >
        <View className="bg-card rounded-3xl p-6 shadow-sm items-center border border-border">
          {/* Grade icon */}
          <View className="rounded-full p-5 mb-4" style={{ backgroundColor: `${gradeColor}20` }}>
            <Ionicons name={gradeIcon as 'trophy'} size={44} color={gradeColor} />
          </View>

          <Text className="text-2xl font-bold text-text mb-1">{Strings.practice.results}</Text>
          <Text className="text-base font-semibold mb-5" style={{ color: gradeColor }}>{grade}</Text>

          {/* Score ring */}
          <View className="items-center mb-5">
            <Text className="text-6xl font-extrabold text-text">{pct}<Text className="text-2xl font-bold">%</Text></Text>
            <Text className="text-sm text-muted mt-1">
              {s} / {t} {Strings.practice.questions} correct
            </Text>
          </View>

          {/* Mode / set badge */}
          <View className="bg-primary/10 border border-primary/20 px-4 py-1.5 rounded-full mb-3">
            <Text className="text-xs font-bold text-primary capitalize tracking-wide">
              {setIdx ? `Set ${setIdx} · ${mode}` : `${mode} mode`}
            </Text>
          </View>

          {/* Unlock state banner — only shown for set-mode sessions */}
          {passedSet ? (
            <View
              className="rounded-2xl px-4 py-3 mb-5 w-full flex-row items-center border"
              style={{
                backgroundColor: `${Colors.success}15`,
                borderColor: `${Colors.success}55`,
              }}
            >
              <Ionicons name="lock-open" size={20} color={Colors.success} />
              <View className="ml-3 flex-1">
                <Text
                  className="text-sm font-bold"
                  style={{ color: Colors.success }}
                >
                  Set {setIdx} cleared · Set {setIdx + 1} unlocked
                </Text>
                <Text className="text-xs text-muted mt-0.5">
                  You scored {pct}% (≥{UNLOCK_PCT}%). Keep the streak going.
                </Text>
              </View>
            </View>
          ) : failedSet ? (
            <View
              className="rounded-2xl px-4 py-3 mb-5 w-full flex-row items-center border"
              style={{
                backgroundColor: `${Colors.warning}15`,
                borderColor: `${Colors.warning}55`,
              }}
            >
              <Ionicons name="lock-closed" size={20} color={Colors.warning} />
              <View className="ml-3 flex-1">
                <Text
                  className="text-sm font-bold"
                  style={{ color: Colors.warning }}
                >
                  Set {setIdx} not cleared
                </Text>
                <Text className="text-xs text-muted mt-0.5">
                  You scored {pct}%. You need {UNLOCK_PCT}% to unlock the next
                  set — try this set again.
                </Text>
              </View>
            </View>
          ) : null}

          {/* Stats row */}
          <View className="flex-row gap-2 w-full mb-2">
            <StatPill icon="checkmark-circle" label="Correct" value={String(s)} tint={Colors.success} />
            <StatPill icon="close-circle" label="Wrong" value={String(wrong)} tint={Colors.error} />
          </View>
          <View className="flex-row gap-2 w-full mb-6">
            <StatPill icon="time-outline" label="Total time" value={formatDuration(sec)} tint={Colors.primary} />
            <StatPill icon="speedometer-outline" label="Avg / Q" value={`${avgSec}s`} tint={Colors.warning} />
          </View>

          {/* Actions */}
          {failedSet ? (
            <Pressable
              onPress={() =>
                router.replace({
                  pathname: '/practice/[topicId]',
                  params: {
                    topicId,
                    mode,
                    setIndex: String(setIdx),
                  },
                })
              }
              accessibilityLabel={`Retry set ${setIdx}`}
              className="bg-warning w-full rounded-2xl py-4 items-center mb-3 flex-row justify-center"
            >
              <Ionicons name="refresh" size={18} color="white" />
              <Text className="text-white font-bold text-base ml-2">
                Retry Set {setIdx}
              </Text>
            </Pressable>
          ) : passedSet ? (
            <Pressable
              onPress={() =>
                router.replace({
                  pathname: '/practice/sets',
                  params: { topicId },
                })
              }
              accessibilityLabel="Continue to next set"
              className="bg-primary w-full rounded-2xl py-4 items-center mb-3 flex-row justify-center"
            >
              <Ionicons name="arrow-forward" size={18} color="white" />
              <Text className="text-white font-bold text-base ml-2">
                Continue
              </Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={() =>
                router.replace({
                  pathname: '/practice/[topicId]',
                  params: { topicId, mode },
                })
              }
              accessibilityLabel={Strings.practice.practiceAgain}
              className="bg-primary w-full rounded-2xl py-4 items-center mb-3 flex-row justify-center"
            >
              <Ionicons name="refresh" size={18} color="white" />
              <Text className="text-white font-bold text-base ml-2">
                {Strings.practice.practiceAgain}
              </Text>
            </Pressable>
          )}

          <Pressable
            onPress={() =>
              inSetMode
                ? router.replace({
                    pathname: '/practice/sets',
                    params: { topicId },
                  })
                : router.replace('/(tabs)/practice')
            }
            accessibilityLabel={
              inSetMode ? 'Back to sets' : Strings.practice.backToTopics
            }
            className="w-full rounded-2xl py-4 items-center border border-border"
          >
            <Text className="text-text font-semibold text-base">
              {inSetMode ? 'Back to Sets' : Strings.practice.backToTopics}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
