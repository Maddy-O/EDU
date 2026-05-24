import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/stores/authStore';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';

interface SubjectCard {
  key: string;
  label: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  bg: string;
}

const SUBJECTS: SubjectCard[] = [
  {
    key: 'math',
    label: 'Mathematics',
    description: 'Algebra, Geometry, Statistics & more',
    icon: 'calculator-outline',
    color: Colors.primary,
    bg: '#4F46E515',
  },
  {
    key: 'science',
    label: 'Science',
    description: 'Physics, Chemistry & Biology',
    icon: 'flask-outline',
    color: Colors.warning,
    bg: '#F59E0B15',
  },
];

export default function PracticeScreen() {
  const cls = useAuthStore((s) => s.user?.class);
  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mt-4 mb-6">
          <Text className="text-2xl font-bold text-text">{Strings.practice.title}</Text>
          <Text className="text-sm text-muted mt-1">
            {cls ? `CBSE Class ${cls} · ` : ''}Choose a subject to start practising
          </Text>
        </View>

        {/* Mock Test entry — full-length CBSE/JEE/NEET papers */}
        <Pressable
          onPress={() => router.push('/(tabs)/mock')}
          accessibilityLabel={Strings.mock.cta}
          className="rounded-3xl mb-5 overflow-hidden"
        >
          <View
            className="px-5 py-4 flex-row items-center"
            style={{ backgroundColor: '#4F46E5' }}
          >
            <View
              className="rounded-2xl p-3 mr-3"
              style={{ backgroundColor: 'rgba(255,255,255,0.18)' }}
            >
              <Ionicons name="document-text-outline" size={26} color="white" />
            </View>
            <View className="flex-1">
              <Text className="text-white font-bold text-base">
                {Strings.mock.cta}
              </Text>
              <Text className="text-white/85 text-xs mt-0.5">
                {Strings.mock.ctaSub}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="white" />
          </View>
        </Pressable>

        {SUBJECTS.map((subject) => (
          <Pressable
            key={subject.key}
            onPress={() => router.push({
              pathname: '/practice/chapters',
              params: { subject: subject.key, label: subject.label },
            })}
            accessibilityLabel={subject.label}
            className="bg-card border border-border rounded-3xl p-5 mb-4"
          >
            <View className="flex-row items-center mb-4">
              <View className="rounded-2xl p-4 mr-4" style={{ backgroundColor: subject.bg }}>
                <Ionicons name={subject.icon} size={32} color={subject.color} />
              </View>
              <View className="flex-1">
                <Text className="text-lg font-bold text-text">{subject.label}</Text>
                <Text className="text-sm text-muted mt-0.5">{subject.description}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={Colors.muted} />
            </View>

            <View className="flex-row gap-2">
              <View className="flex-row items-center bg-primary/10 rounded-full px-3 py-1 gap-1">
                <Ionicons name="school-outline" size={12} color={Colors.primary} />
                <Text className="text-xs font-semibold text-primary">
                  {Strings.practice.foundation}
                </Text>
              </View>
              <View className="flex-row items-center bg-warning/10 rounded-full px-3 py-1 gap-1">
                <Ionicons name="trophy-outline" size={12} color={Colors.warning} />
                <Text className="text-xs font-semibold text-warning">
                  {Strings.practice.competitive}
                </Text>
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
