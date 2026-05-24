import React from 'react';
import { View, Text, ScrollView, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/stores/authStore';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const user = useAuthStore((s) => s.user);
  const firstName = user?.name?.split(' ')[0] ?? '';

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="mt-4 mb-6 flex-row items-start justify-between">
          <View className="flex-1 mr-3">
            <Text className="text-2xl font-bold text-text">
              {greeting()}, {firstName}!
            </Text>
            <Text className="text-sm text-muted mt-1">
              Class {user?.class ?? '—'} · {user?.school_name ?? ''}
            </Text>
          </View>
          <Pressable
            onPress={() => Alert.alert('Notifications', 'Notifications are coming soon.')}
            accessibilityLabel="Notifications"
            className="bg-card border border-border rounded-full p-2.5 mt-1"
          >
            <Ionicons name="notifications-outline" size={20} color={Colors.text} />
          </Pressable>
        </View>

        {/* Rank card */}
        <LinearGradient
          colors={['#4F46E5', '#6366F1', '#818CF8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: 24, marginBottom: 16, padding: 20 }}
        >
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-white/80 text-xs font-semibold uppercase tracking-wide">
              {Strings.home.yourRank}
            </Text>
            <Ionicons name="trophy-outline" size={18} color="rgba(255,255,255,0.7)" />
          </View>
          <Text className="text-white text-4xl font-extrabold mb-3">Unranked</Text>
          <View className="flex-row items-center gap-2">
            <View className="bg-white/20 rounded-full px-3 py-1">
              <Text className="text-white text-xs font-semibold">All India</Text>
            </View>
            <View className="bg-white/20 rounded-full px-3 py-1">
              <Text className="text-white text-xs font-semibold">Class {user?.class}</Text>
            </View>
          </View>
          <Text className="text-white/70 text-xs mt-3">
            Complete your first practice session to earn a rank
          </Text>
        </LinearGradient>

        {/* Stats row */}
        <View className="flex-row gap-3 mb-4">
          <View className="flex-1 bg-card rounded-2xl p-4 items-center border border-border">
            <Ionicons name="flame" size={26} color={Colors.warning} />
            <Text className="text-2xl font-bold text-text mt-1">0</Text>
            <Text className="text-xs text-muted mt-0.5">{Strings.home.streak}</Text>
          </View>
          <View className="flex-1 bg-card rounded-2xl p-4 items-center border border-border">
            <Ionicons name="checkmark-circle" size={26} color={Colors.success} />
            <Text className="text-2xl font-bold text-text mt-1">0</Text>
            <Text className="text-xs text-muted mt-0.5">Solved Today</Text>
          </View>
          <View className="flex-1 bg-card rounded-2xl p-4 items-center border border-border">
            <Ionicons name="bar-chart" size={26} color={Colors.primary} />
            <Text className="text-2xl font-bold text-text mt-1">—</Text>
            <Text className="text-xs text-muted mt-0.5">Accuracy</Text>
          </View>
        </View>

        {/* Practice CTA */}
        <Pressable
          onPress={() => router.push('/(tabs)/practice')}
          accessibilityLabel={Strings.home.practiceNow}
          className="rounded-2xl mb-3 overflow-hidden"
        >
          <LinearGradient
            colors={['#4F46E5', '#818CF8']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ padding: 20, flexDirection: 'row', alignItems: 'center' }}
          >
            <View className="flex-1">
              <Text className="text-white font-bold text-lg mb-0.5">
                {Strings.home.practiceNow}
              </Text>
              <Text className="text-white/80 text-sm">Pick a topic and start earning rank</Text>
            </View>
            <Ionicons name="arrow-forward-circle" size={36} color="white" />
          </LinearGradient>
        </Pressable>

        {/* Mock Test CTA */}
        <Pressable
          onPress={() => router.push('/(tabs)/mock')}
          accessibilityLabel={Strings.mock.cta}
          className="rounded-2xl mb-3 overflow-hidden border border-border bg-card"
        >
          <View className="p-4 flex-row items-center">
            <View
              className="rounded-2xl p-3 mr-3"
              style={{ backgroundColor: '#4F46E515' }}
            >
              <Ionicons name="document-text-outline" size={26} color={Colors.primary} />
            </View>
            <View className="flex-1">
              <Text className="text-text font-bold text-base mb-0.5">
                {Strings.mock.cta}
              </Text>
              <Text className="text-muted text-xs">{Strings.mock.ctaSub}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.muted} />
          </View>
        </Pressable>

        {/* Quick subjects */}
        <View className="flex-row gap-3 mb-3">
          <Pressable
            onPress={() => router.push({ pathname: '/practice/chapters', params: { subject: 'math', label: 'Mathematics' } })}
            accessibilityLabel="Practice Mathematics"
            className="flex-1 bg-card border border-border rounded-2xl p-4 items-center"
          >
            <Ionicons name="calculator-outline" size={28} color={Colors.primary} />
            <Text className="text-sm font-semibold text-text mt-2">Math</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push({ pathname: '/practice/chapters', params: { subject: 'science', label: 'Science' } })}
            accessibilityLabel="Practice Science"
            className="flex-1 bg-card border border-border rounded-2xl p-4 items-center"
          >
            <Ionicons name="flask-outline" size={28} color={Colors.success} />
            <Text className="text-sm font-semibold text-text mt-2">Science</Text>
          </Pressable>
        </View>

        {/* Plan banner — show only for free users */}
        {user?.plan === 'free' && (
          <View className="bg-card border border-border rounded-2xl p-4 flex-row items-center gap-3">
            <Ionicons name="star-outline" size={22} color={Colors.warning} />
            <View className="flex-1">
              <Text className="text-sm font-semibold text-text">Free Plan</Text>
              <Text className="text-xs text-muted mt-0.5">
                Upgrade to unlock Competitive mode &amp; full rankings
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
