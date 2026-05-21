import React, { useState } from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/stores/authStore';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';
import { LeaderboardEntry, LeaderboardFilter } from '@/types';

// ─── Mock data (replace with useLeaderboard(filter) hook when backend ready) ──

const MOCK: LeaderboardEntry[] = [
  { rank: 1, user_id: 'u1', name: 'Aryan Gupta', username: 'aryan_g', avatar_url: null, school_name: 'DPS Noida', city: 'Noida', score: 2840, accuracy: 94 },
  { rank: 2, user_id: 'u2', name: 'Priya Sharma', username: 'priya_s', avatar_url: null, school_name: 'Ryan International', city: 'Mumbai', score: 2710, accuracy: 91 },
  { rank: 3, user_id: 'u3', name: 'Rohan Mehta', username: 'rohan_m', avatar_url: null, school_name: 'KV No.1', city: 'Delhi', score: 2650, accuracy: 89 },
  { rank: 4, user_id: 'u4', name: 'Sneha Patel', username: 'sneha_p', avatar_url: null, school_name: 'Narayana School', city: 'Hyderabad', score: 2580, accuracy: 87 },
  { rank: 5, user_id: 'u5', name: 'Karan Singh', username: 'karan_s', avatar_url: null, school_name: 'DAV Public School', city: 'Chandigarh', score: 2490, accuracy: 85 },
  { rank: 6, user_id: 'u6', name: 'Ananya Roy', username: 'ananya_r', avatar_url: null, school_name: 'St. Xavier\'s', city: 'Kolkata', score: 2430, accuracy: 83 },
  { rank: 7, user_id: 'u7', name: 'Vikram Nair', username: 'vikram_n', avatar_url: null, school_name: 'Kendriya Vidyalaya', city: 'Kochi', score: 2380, accuracy: 82 },
];

const MEDAL_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32'];
const FILTERS: { key: LeaderboardFilter; label: string }[] = [
  { key: 'national', label: Strings.leaderboard.national },
  { key: 'city',     label: Strings.leaderboard.city },
  { key: 'school',   label: Strings.leaderboard.school },
];

// ─── Podium (top 3) ───────────────────────────────────────────────────────────

function Podium({ entries }: { entries: LeaderboardEntry[] }) {
  const order = [entries[1], entries[0], entries[2]].filter(Boolean);
  const heights = [80, 100, 70];

  return (
    <View className="flex-row justify-center items-end px-4 pt-4 pb-6 gap-3">
      {order.map((entry, i) => {
        const isCenter = i === 1;
        const medalColor = MEDAL_COLORS[entry.rank - 1];
        return (
          <View key={entry.user_id} className="flex-1 items-center">
            <View className="w-14 h-14 rounded-full bg-primary/10 items-center justify-center mb-1"
              style={{ borderWidth: 2, borderColor: medalColor }}>
              <Text className="text-lg font-bold text-text">
                {entry.name.charAt(0)}
              </Text>
            </View>
            <Text className="text-xs font-semibold text-text text-center" numberOfLines={1}>
              {entry.name.split(' ')[0]}
            </Text>
            <Text className="text-xs text-muted mb-2">{entry.score} pts</Text>
            <View className="w-full rounded-t-xl items-center justify-center py-2"
              style={{ height: heights[i], backgroundColor: medalColor + '30', borderTopWidth: 2, borderColor: medalColor }}>
              <Text style={{ color: medalColor }} className="text-xl font-bold">
                #{entry.rank}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ─── Rank row ─────────────────────────────────────────────────────────────────

function RankRow({ entry, isYou }: { entry: LeaderboardEntry; isYou: boolean }) {
  return (
    <View className={`flex-row items-center px-4 py-3 mx-4 mb-2 rounded-2xl border ${
      isYou ? 'bg-primary/10 border-primary' : 'bg-card border-border'
    }`}>
      <Text className={`w-8 text-sm font-bold ${isYou ? 'text-primary' : 'text-muted'}`}>
        #{entry.rank}
      </Text>
      <View className="w-9 h-9 rounded-full bg-primary/10 items-center justify-center mr-3">
        <Text className="text-sm font-bold text-primary">{entry.name.charAt(0)}</Text>
      </View>
      <View className="flex-1">
        <Text className={`text-sm font-semibold ${isYou ? 'text-primary' : 'text-text'}`}>
          {entry.name} {isYou ? '(You)' : ''}
        </Text>
        <Text className="text-xs text-muted" numberOfLines={1}>{entry.school_name}</Text>
      </View>
      <View className="items-end">
        <Text className="text-sm font-bold text-text">{entry.score}</Text>
        <Text className="text-xs text-muted">{entry.accuracy}%</Text>
      </View>
    </View>
  );
}

// ─── Leaderboard screen ───────────────────────────────────────────────────────

export default function LeaderboardScreen() {
  const [filter, setFilter] = useState<LeaderboardFilter>('national');
  const user = useAuthStore((s) => s.user);

  const top3 = MOCK.slice(0, 3);
  const rest = MOCK.slice(3);

  // Mock "your" entry — will come from API
  const yourEntry: LeaderboardEntry = {
    rank: 1234, user_id: user?.id ?? '', name: user?.name ?? 'You',
    username: user?.username ?? '', avatar_url: null,
    school_name: user?.school_name ?? '', city: user?.city ?? '',
    score: 0, accuracy: 0,
  };

  return (
    <SafeAreaView className="flex-1 bg-bg">
      {/* Header */}
      <View className="px-4 pt-4 pb-2">
        <Text className="text-2xl font-bold text-text">{Strings.leaderboard.title}</Text>
      </View>

      {/* Filter tabs */}
      <View className="flex-row bg-card mx-4 my-3 rounded-2xl p-1 border border-border">
        {FILTERS.map(({ key, label }) => (
          <Pressable key={key} onPress={() => setFilter(key)} accessibilityLabel={label}
            className={`flex-1 py-2 rounded-xl items-center ${filter === key ? 'bg-primary' : ''}`}>
            <Text className={`text-sm font-semibold ${filter === key ? 'text-white' : 'text-muted'}`}>
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={rest}
        keyExtractor={(e) => e.user_id}
        ListHeaderComponent={<Podium entries={top3} />}
        renderItem={({ item }) => (
          <RankRow entry={item} isYou={item.user_id === user?.id} />
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      />

      {/* Pinned: your position */}
      <View className="absolute bottom-0 left-0 right-0 bg-bg border-t border-border px-4 py-3">
        <Text className="text-xs font-semibold text-muted mb-2 uppercase tracking-wide">
          {Strings.leaderboard.yourPosition}
        </Text>
        <RankRow entry={yourEntry} isYou />
      </View>
    </SafeAreaView>
  );
}
