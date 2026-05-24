import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';
import {
  useMockBlueprints,
  useStartMockPaper,
} from '@/hooks/useMockTest';
import { useMockTestStore } from '@/stores/mockTestStore';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { MockBlueprintSummary } from '@/types';

interface PaperGroup {
  key: 'cbse' | 'competitive';
  title: string;
  blueprints: MockBlueprintSummary[];
}

function iconForPattern(pattern: string): keyof typeof Ionicons.glyphMap {
  if (pattern.toLowerCase().includes('neet')) return 'medkit-outline';
  if (pattern.toLowerCase().includes('advanced')) return 'rocket-outline';
  if (pattern.toLowerCase().includes('main')) return 'flash-outline';
  return 'school-outline';
}

// Each exam pattern gets its own accent color so the picker stays
// scannable even when many blueprints share the same neutral card.
function accentForPattern(pattern: string): string {
  if (pattern.toLowerCase().includes('neet')) return '#E11D48'; // rose
  if (pattern.toLowerCase().includes('advanced')) return '#7C3AED'; // violet
  if (pattern.toLowerCase().includes('main')) return '#0EA5E9'; // sky
  return Colors.primary;
}

function BlueprintCard({
  blueprint,
  onPress,
  disabled,
}: {
  blueprint: MockBlueprintSummary;
  onPress: () => void;
  disabled: boolean;
}) {
  const accent = accentForPattern(blueprint.exam_pattern);
  const icon = iconForPattern(blueprint.exam_pattern);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={`Start ${blueprint.name}`}
      className="bg-card border border-border rounded-3xl p-5 mb-4"
      style={{ opacity: disabled ? 0.55 : 1 }}
    >
      <View className="flex-row items-start mb-3">
        <View
          className="rounded-2xl p-3.5 mr-3"
          style={{ backgroundColor: `${accent}15` }}
        >
          <Ionicons name={icon} size={26} color={accent} />
        </View>
        <View className="flex-1">
          <Text className="text-base font-bold text-text leading-5">
            {blueprint.name}
          </Text>
          <Text className="text-xs text-muted mt-1">
            {blueprint.subject_label}
          </Text>
        </View>
        <View
          className="rounded-full px-2.5 py-1"
          style={{ backgroundColor: `${accent}15` }}
        >
          <Text className="text-xs font-semibold" style={{ color: accent }}>
            {blueprint.exam_pattern}
          </Text>
        </View>
      </View>
      <View className="flex-row items-center gap-3 mt-1">
        <View className="flex-row items-center gap-1">
          <Ionicons name="help-circle-outline" size={14} color={Colors.muted} />
          <Text className="text-xs text-muted">
            {blueprint.total_questions} Q
          </Text>
        </View>
        <View className="flex-row items-center gap-1">
          <Ionicons name="time-outline" size={14} color={Colors.muted} />
          <Text className="text-xs text-muted">
            {blueprint.duration_minutes} min
          </Text>
        </View>
        <View className="flex-row items-center gap-1">
          <Ionicons name="trophy-outline" size={14} color={Colors.muted} />
          <Text className="text-xs text-muted">
            {blueprint.total_marks} marks
          </Text>
        </View>
        <View className="flex-1" />
        <Ionicons name="chevron-forward" size={18} color={Colors.muted} />
      </View>
    </Pressable>
  );
}

export default function MockTestsIndexScreen() {
  const { data, isLoading, isError, error, refetch } = useMockBlueprints();
  const startPaper = useStartMockPaper();
  const beginPaper = useMockTestStore((s) => s.startPaper);

  const groups = useMemo<PaperGroup[]>(() => {
    const list = data ?? [];
    const cbse: MockBlueprintSummary[] = [];
    const comp: MockBlueprintSummary[] = [];
    for (const b of list) {
      const p = b.exam_pattern.toLowerCase();
      if (p.includes('cbse')) cbse.push(b);
      else comp.push(b);
    }
    cbse.sort((a, b) => a.class_level - b.class_level || a.name.localeCompare(b.name));
    comp.sort((a, b) => a.total_questions - b.total_questions);
    const out: PaperGroup[] = [];
    if (cbse.length)
      out.push({ key: 'cbse', title: Strings.mock.cbsePapers, blueprints: cbse });
    if (comp.length)
      out.push({
        key: 'competitive',
        title: Strings.mock.competitivePapers,
        blueprints: comp,
      });
    return out;
  }, [data]);

  const onPickBlueprint = (bp: MockBlueprintSummary) => {
    if (startPaper.isPending) return;
    Alert.alert(
      bp.name,
      `${bp.total_questions} questions · ${bp.duration_minutes} minutes · ` +
        `${bp.total_marks} marks\n\nAnti-repeat is enforced — every attempt picks new questions.`,
      [
        { text: Strings.common.cancel, style: 'cancel' },
        {
          text: Strings.mock.startPaper,
          onPress: () => {
            startPaper.mutate(bp.id, {
              onSuccess: (resp) => {
                beginPaper(resp.test_id, resp.duration_minutes);
                router.push({
                  pathname: '/(tabs)/mock/take/[testId]',
                  params: { testId: resp.test_id },
                });
              },
              onError: (e: unknown) => {
                const msg = e instanceof Error ? e.message : String(e);
                Alert.alert(Strings.common.error, msg);
              },
            });
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={['#4F46E5', '#818CF8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 24, padding: 20, marginTop: 12, marginBottom: 16 }}
        >
          <View className="flex-row items-center mb-2">
            <Ionicons
              name="document-text-outline"
              size={20}
              color="rgba(255,255,255,0.85)"
            />
            <Text className="text-white/85 text-xs font-semibold uppercase tracking-wide ml-1.5">
              {Strings.mock.title}
            </Text>
          </View>
          <Text className="text-white text-2xl font-extrabold leading-7 mb-2">
            {Strings.mock.subtitle}
          </Text>
          <Text className="text-white/85 text-sm">
            CBSE Board, JEE Main, JEE Advanced & NEET patterns — full
            timing, full marking, fresh questions every attempt.
          </Text>
        </LinearGradient>

        {isLoading && (
          <View className="py-16 items-center">
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text className="text-sm text-muted mt-3">
              {Strings.common.loading}
            </Text>
          </View>
        )}

        {isError && !isLoading && (
          <ErrorState
            message={error instanceof Error ? error.message : Strings.common.error}
            onRetry={refetch}
          />
        )}

        {!isLoading && !isError && groups.length === 0 && (
          <EmptyState
            title={Strings.mock.noBlueprints}
            description={Strings.mock.noBlueprintsDesc}
          />
        )}

        {groups.map((g) => (
          <View key={g.key} className="mb-2">
            <Text className="text-sm font-bold text-muted uppercase tracking-wide mb-3 mt-1">
              {g.title}
            </Text>
            {g.blueprints.map((bp) => (
              <BlueprintCard
                key={bp.id}
                blueprint={bp}
                onPress={() => onPickBlueprint(bp)}
                disabled={startPaper.isPending}
              />
            ))}
          </View>
        ))}

        {startPaper.isPending && (
          <View className="py-4 items-center">
            <ActivityIndicator color={Colors.primary} />
            <Text className="text-xs text-muted mt-2">Preparing your paper…</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
