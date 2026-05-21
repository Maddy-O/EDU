import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/stores/authStore';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';

interface StatCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  value: string;
  label: string;
}

function StatCard({ icon, iconColor, value, label }: StatCardProps) {
  return (
    <View className="flex-1 bg-card rounded-2xl p-4 items-center border border-border">
      <Ionicons name={icon} size={26} color={iconColor} />
      <Text className="text-2xl font-bold text-text mt-1">{value}</Text>
      <Text className="text-xs text-muted mt-0.5 text-center">{label}</Text>
    </View>
  );
}

interface SubjectBarProps {
  label: string;
  color: string;
  bg: string;
  icon: keyof typeof Ionicons.glyphMap;
  percent: number;
  solved: number;
}

function SubjectBar({ label, color, bg, icon, percent, solved }: SubjectBarProps) {
  return (
    <View className="bg-card border border-border rounded-2xl p-4 mb-3">
      <View className="flex-row items-center mb-3">
        <View className="rounded-xl p-2 mr-3" style={{ backgroundColor: bg }}>
          <Ionicons name={icon} size={18} color={color} />
        </View>
        <Text className="text-base font-semibold text-text flex-1">{label}</Text>
        <Text className="text-sm font-bold" style={{ color }}>{solved} solved</Text>
      </View>
      <View className="h-2 bg-border rounded-full">
        <View
          className="h-full rounded-full"
          style={{ width: `${percent}%`, backgroundColor: color }}
        />
      </View>
      <Text className="text-xs text-muted mt-1.5">{percent}% accuracy</Text>
    </View>
  );
}

export default function ProgressScreen() {
  const user = useAuthStore((s) => s.user);

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="mt-4 mb-6">
          <Text className="text-2xl font-bold text-text">{Strings.progress.title}</Text>
          <Text className="text-sm text-muted mt-1">{Strings.progress.subtitle}</Text>
        </View>

        {/* Stats row */}
        <View className="flex-row gap-3 mb-6">
          <StatCard
            icon="flame"
            iconColor={Colors.warning}
            value="0"
            label={Strings.progress.streak}
          />
          <StatCard
            icon="checkmark-circle"
            iconColor={Colors.success}
            value="0"
            label={Strings.progress.totalQuestions}
          />
          <StatCard
            icon="bar-chart"
            iconColor={Colors.primary}
            value="—"
            label={Strings.progress.accuracy}
          />
        </View>

        {/* Subject breakdown */}
        <Text className="text-base font-bold text-text mb-3">
          {Strings.progress.subjectBreakdown}
        </Text>
        <SubjectBar
          label="Mathematics"
          color={Colors.primary}
          bg="#6C63FF15"
          icon="calculator-outline"
          percent={0}
          solved={0}
        />
        <SubjectBar
          label="Science"
          color={Colors.success}
          bg="#4CAF5015"
          icon="flask-outline"
          percent={0}
          solved={0}
        />

        {/* Recent sessions */}
        <Text className="text-base font-bold text-text mt-2 mb-3">
          {Strings.progress.recentSessions}
        </Text>
        <View className="bg-card border border-border rounded-2xl p-8 items-center">
          <Ionicons name="document-text-outline" size={44} color={Colors.muted} />
          <Text className="text-base font-semibold text-text mt-3">
            {Strings.progress.noSessions}
          </Text>
          <Text className="text-sm text-muted mt-1 text-center">
            {Strings.progress.noSessionsDesc}
          </Text>
        </View>

        {/* Coming soon note */}
        <View className="bg-primary/10 border border-primary/20 rounded-2xl p-4 mt-4 flex-row items-center gap-3">
          <Ionicons name="time-outline" size={20} color={Colors.primary} />
          <Text className="text-sm text-primary flex-1">{Strings.progress.comingSoon}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
