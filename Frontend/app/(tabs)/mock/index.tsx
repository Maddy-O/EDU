import React, { useMemo } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';
import { useMockBlueprints, useStartMockPaper } from '@/hooks/useMockTest';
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

function accentForPattern(pattern: string): string {
  if (pattern.toLowerCase().includes('neet')) return '#E11D48';
  if (pattern.toLowerCase().includes('advanced')) return '#7C3AED';
  if (pattern.toLowerCase().includes('main')) return '#0EA5E9';
  return Colors.primary;
}

function BlueprintCard({ blueprint, onPress, disabled }: {
  blueprint: MockBlueprintSummary; onPress: () => void; disabled: boolean;
}) {
  const accent = accentForPattern(blueprint.exam_pattern);
  const icon = iconForPattern(blueprint.exam_pattern);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={`Start ${blueprint.name}`}
      style={[s.blueprintCard, { opacity: disabled ? 0.55 : 1 }]}
    >
      <View style={s.blueprintTop}>
        <View style={[s.blueprintIconWrap, { backgroundColor: `${accent}15` }]}>
          <Ionicons name={icon} size={24} color={accent} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.blueprintName}>{blueprint.name}</Text>
          <Text style={s.blueprintSubject}>{blueprint.subject_label}</Text>
        </View>
        <View style={[s.patternPill, { backgroundColor: `${accent}15` }]}>
          <Text style={[s.patternPillText, { color: accent }]}>{blueprint.exam_pattern}</Text>
        </View>
      </View>
      <View style={s.blueprintMeta}>
        <View style={s.metaItem}>
          <Ionicons name="help-circle-outline" size={13} color={Colors.muted} />
          <Text style={s.metaText}>{blueprint.total_questions} Q</Text>
        </View>
        <View style={s.metaItem}>
          <Ionicons name="time-outline" size={13} color={Colors.muted} />
          <Text style={s.metaText}>{blueprint.duration_minutes} min</Text>
        </View>
        <View style={s.metaItem}>
          <Ionicons name="trophy-outline" size={13} color={Colors.muted} />
          <Text style={s.metaText}>{blueprint.total_marks} marks</Text>
        </View>
        <View style={{ flex: 1 }} />
        <Ionicons name="chevron-forward" size={16} color={Colors.outlineVariant} />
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
    if (cbse.length) out.push({ key: 'cbse', title: Strings.mock.cbsePapers, blueprints: cbse });
    if (comp.length) out.push({ key: 'competitive', title: Strings.mock.competitivePapers, blueprints: comp });
    return out;
  }, [data]);

  const onPickBlueprint = (bp: MockBlueprintSummary) => {
    if (startPaper.isPending) return;
    Alert.alert(
      bp.name,
      `${bp.total_questions} questions · ${bp.duration_minutes} minutes · ${bp.total_marks} marks\n\nAnti-repeat is enforced — every attempt picks new questions.`,
      [
        { text: Strings.common.cancel, style: 'cancel' },
        {
          text: Strings.mock.startPaper,
          onPress: () => {
            startPaper.mutate(bp.id, {
              onSuccess: (resp) => {
                beginPaper(resp.test_id, resp.duration_minutes);
                router.push({ pathname: '/(tabs)/mock/take/[testId]', params: { testId: resp.test_id } });
              },
              onError: (e: unknown) => {
                Alert.alert(Strings.common.error, e instanceof Error ? e.message : String(e));
              },
            });
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 96 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ──────────────────────────────────────────────────────── */}
        <View style={s.header}>
          <Text style={s.title}>{Strings.mock.title}</Text>
          <Text style={s.subtitle}>{Strings.mock.subtitle}</Text>
        </View>

        {/* ── Hero card ───────────────────────────────────────────────────── */}
        <LinearGradient
          colors={['rgba(99,102,241,0.22)', 'rgba(18,15,48,0.97)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={s.heroCard}
        >
          <Ionicons name="document-text-outline" size={28} color={Colors.primary} style={{ marginBottom: 12 }} />
          <Text style={s.heroTitle}>Full mock papers, timed & scored</Text>
          <Text style={s.heroDesc}>
            CBSE Board, JEE Main, JEE Advanced & NEET patterns — full timing, full marking, fresh questions every attempt.
          </Text>
        </LinearGradient>

        {isLoading && (
          <View style={s.loadingWrap}>
            <ActivityIndicator size="large" color={Colors.primaryContainer} />
            <Text style={s.loadingText}>{Strings.common.loading}</Text>
          </View>
        )}

        {isError && !isLoading && (
          <ErrorState message={error instanceof Error ? error.message : Strings.common.error} onRetry={refetch} />
        )}

        {!isLoading && !isError && groups.length === 0 && (
          <EmptyState title={Strings.mock.noBlueprints} description={Strings.mock.noBlueprintsDesc} />
        )}

        {groups.map((g) => (
          <View key={g.key} style={{ marginBottom: 8 }}>
            <Text style={s.sectionHead}>{g.title}</Text>
            {g.blueprints.map((bp) => (
              <BlueprintCard key={bp.id} blueprint={bp} onPress={() => onPickBlueprint(bp)} disabled={startPaper.isPending} />
            ))}
          </View>
        ))}

        {startPaper.isPending && (
          <View style={s.loadingWrap}>
            <ActivityIndicator color={Colors.primaryContainer} />
            <Text style={s.loadingText}>Preparing your paper…</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  header: { marginTop: 16, marginBottom: 20 },
  title: { fontSize: 26, color: Colors.text, fontFamily: 'Inter_600SemiBold', letterSpacing: -0.7, marginBottom: 4 },
  subtitle: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_400Regular' },
  heroCard: {
    borderRadius: 20, padding: 20, marginBottom: 24,
    borderWidth: 1, borderColor: 'rgba(99,102,241,0.25)',
  },
  heroTitle: { fontSize: 16, color: Colors.text, fontFamily: 'Inter_600SemiBold', letterSpacing: -0.3, marginBottom: 6 },
  heroDesc: { fontSize: 13, color: 'rgba(255,255,255,0.55)', fontFamily: 'Inter_400Regular', lineHeight: 20 },
  sectionHead: {
    fontSize: 11, color: Colors.muted, fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.9, textTransform: 'uppercase', marginBottom: 12, marginTop: 4,
  },
  blueprintCard: {
    backgroundColor: Colors.card, borderRadius: 18,
    padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  blueprintTop: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  blueprintIconWrap: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  blueprintName: { fontSize: 14, color: Colors.text, fontFamily: 'Inter_600SemiBold', marginBottom: 3, lineHeight: 20 },
  blueprintSubject: { fontSize: 11, color: Colors.muted, fontFamily: 'Inter_400Regular' },
  patternPill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  patternPillText: { fontSize: 11, fontFamily: 'Inter_600SemiBold' },
  blueprintMeta: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, color: Colors.muted, fontFamily: 'Inter_400Regular' },
  loadingWrap: { paddingVertical: 48, alignItems: 'center' },
  loadingText: { fontSize: 13, color: Colors.muted, fontFamily: 'Inter_400Regular', marginTop: 12 },
});
