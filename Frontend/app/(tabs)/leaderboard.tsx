import React, { useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '@/stores/authStore';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';
import { LeaderboardEntry, LeaderboardFilter } from '@/types';

const MOCK: LeaderboardEntry[] = [
  { rank: 1, user_id: 'u1', name: 'Aryan Gupta', username: 'aryan_g', avatar_url: null, school_name: 'DPS Noida', city: 'Noida', score: 2840, accuracy: 94 },
  { rank: 2, user_id: 'u2', name: 'Priya Sharma', username: 'priya_s', avatar_url: null, school_name: 'Ryan International', city: 'Mumbai', score: 2710, accuracy: 91 },
  { rank: 3, user_id: 'u3', name: 'Rohan Mehta', username: 'rohan_m', avatar_url: null, school_name: 'KV No.1', city: 'Delhi', score: 2650, accuracy: 89 },
  { rank: 4, user_id: 'u4', name: 'Sneha Patel', username: 'sneha_p', avatar_url: null, school_name: 'Narayana School', city: 'Hyderabad', score: 2580, accuracy: 87 },
  { rank: 5, user_id: 'u5', name: 'Karan Singh', username: 'karan_s', avatar_url: null, school_name: 'DAV Public School', city: 'Chandigarh', score: 2490, accuracy: 85 },
  { rank: 6, user_id: 'u6', name: 'Ananya Roy', username: 'ananya_r', avatar_url: null, school_name: "St. Xavier's", city: 'Kolkata', score: 2430, accuracy: 83 },
  { rank: 7, user_id: 'u7', name: 'Vikram Nair', username: 'vikram_n', avatar_url: null, school_name: 'Kendriya Vidyalaya', city: 'Kochi', score: 2380, accuracy: 82 },
];

const MEDAL: [string, string][] = [
  ['#FFD700', 'rgba(255,215,0,0.14)'],
  ['#C0C0C0', 'rgba(192,192,192,0.14)'],
  ['#CD7F32', 'rgba(205,127,50,0.14)'],
];

const FILTERS: { key: LeaderboardFilter; label: string }[] = [
  { key: 'national', label: Strings.leaderboard.national },
  { key: 'city',     label: Strings.leaderboard.city },
  { key: 'school',   label: Strings.leaderboard.school },
];

// ─── Avatar ───────────────────────────────────────────────────────────────────

function Avatar({ name, size = 48, borderColor }: { name: string; size?: number; borderColor?: string }) {
  const initial = name.charAt(0).toUpperCase();
  return (
    <View
      style={[
        s.avatar,
        { width: size, height: size, borderRadius: size / 2 },
        borderColor ? { borderWidth: 2, borderColor } : undefined,
      ]}
    >
      <Text style={[s.avatarText, { fontSize: size * 0.38 }]}>{initial}</Text>
    </View>
  );
}

// ─── Podium ───────────────────────────────────────────────────────────────────

function Podium({ entries }: { entries: LeaderboardEntry[] }) {
  const order = [entries[1], entries[0], entries[2]].filter(Boolean);
  const heights = [76, 104, 62];
  const sizes = [48, 58, 44];

  return (
    <View style={s.podiumWrap}>
      {order.map((entry, i) => {
        const [medal, medalBg] = MEDAL[entry.rank - 1];
        const isCenter = i === 1;
        return (
          <View key={entry.user_id} style={s.podiumCol}>
            {isCenter && (
              <View style={s.crownWrap}>
                <Text style={{ fontSize: 22 }}>👑</Text>
              </View>
            )}
            <Avatar name={entry.name} size={sizes[i]} borderColor={medal} />
            <Text style={[s.podiumName, isCenter && { color: Colors.text }]} numberOfLines={1}>
              {entry.name.split(' ')[0]}
            </Text>
            <Text style={s.podiumScore}>{entry.score}</Text>
            <View style={[s.podiumBlock, { height: heights[i], backgroundColor: medalBg, borderColor: medal }]}>
              <Text style={[s.podiumRank, { color: medal }]}>#{entry.rank}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ─── RankRow ──────────────────────────────────────────────────────────────────

function RankRow({ entry, isYou }: { entry: LeaderboardEntry; isYou: boolean }) {
  return (
    <View style={[s.rankRow, isYou && s.rankRowYou]}>
      <Text style={[s.rankNum, isYou && { color: Colors.primary }]}>#{entry.rank}</Text>
      <Avatar name={entry.name} size={36} borderColor={isYou ? Colors.primary : undefined} />
      <View style={s.rankInfo}>
        <Text style={[s.rankName, isYou && { color: Colors.primary }]} numberOfLines={1}>
          {entry.name}{isYou ? ' (You)' : ''}
        </Text>
        <Text style={s.rankSchool} numberOfLines={1}>{entry.school_name}</Text>
      </View>
      <View style={s.rankRight}>
        <Text style={s.rankScore}>{entry.score}</Text>
        <Text style={s.rankAccuracy}>{entry.accuracy}%</Text>
      </View>
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function LeaderboardScreen() {
  const [filter, setFilter] = useState<LeaderboardFilter>('national');
  const user = useAuthStore((s) => s.user);

  const top3 = MOCK.slice(0, 3);
  const rest = MOCK.slice(3);

  const yourEntry: LeaderboardEntry = {
    rank: 1234,
    user_id: user?.id ?? '',
    name: user?.name ?? 'You',
    username: user?.username ?? '',
    avatar_url: null,
    school_name: user?.school_name ?? '',
    city: user?.city ?? '',
    score: 0,
    accuracy: 0,
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.title}>{Strings.leaderboard.title}</Text>
      </View>

      {/* Filter pills */}
      <View style={s.filterWrap}>
        {FILTERS.map(({ key, label }) => (
          <Pressable
            key={key}
            onPress={() => setFilter(key)}
            accessibilityLabel={label}
            style={[s.filterPill, filter === key && s.filterPillActive]}
          >
            <Text style={[s.filterText, filter === key && s.filterTextActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={rest}
        keyExtractor={(e) => e.user_id}
        ListHeaderComponent={<Podium entries={top3} />}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 20 }}>
            <RankRow entry={item} isYou={item.user_id === user?.id} />
          </View>
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 160 }}
      />

      {/* Pinned: your position — sits above floating tab bar */}
      <View style={s.yourWrap}>
        <Text style={s.yourLabel}>{Strings.leaderboard.yourPosition}</Text>
        <RankRow entry={yourEntry} isYou />
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 4 },
  title: {
    fontSize: 26,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.7,
  },
  filterWrap: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  filterPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 999,
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  filterPillActive: {
    backgroundColor: Colors.primaryContainer,
    borderColor: Colors.primaryContainer,
  },
  filterText: {
    fontSize: 12,
    color: Colors.muted,
    fontFamily: 'Inter_600SemiBold',
  },
  filterTextActive: {
    color: '#fff',
  },
  podiumWrap: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
    gap: 10,
  },
  podiumCol: {
    flex: 1,
    alignItems: 'center',
  },
  crownWrap: {
    marginBottom: 4,
  },
  podiumName: {
    fontSize: 12,
    color: Colors.muted,
    fontFamily: 'Inter_600SemiBold',
    marginTop: 6,
    marginBottom: 2,
  },
  podiumScore: {
    fontSize: 11,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
    marginBottom: 8,
  },
  podiumBlock: {
    width: '100%',
    borderRadius: 12,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  podiumRank: {
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
    paddingVertical: 8,
  },
  avatar: {
    backgroundColor: 'rgba(99,102,241,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: Colors.primary,
    fontFamily: 'Inter_600SemiBold',
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    gap: 10,
  },
  rankRowYou: {
    backgroundColor: 'rgba(99,102,241,0.09)',
    borderColor: 'rgba(99,102,241,0.3)',
  },
  rankNum: {
    width: 36,
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.muted,
  },
  rankInfo: { flex: 1 },
  rankName: {
    fontSize: 13,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 2,
  },
  rankSchool: {
    fontSize: 11,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
  },
  rankRight: { alignItems: 'flex-end' },
  rankScore: {
    fontSize: 13,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 2,
  },
  rankAccuracy: {
    fontSize: 11,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
  },
  yourWrap: {
    position: 'absolute',
    bottom: 98,
    left: 20,
    right: 20,
    backgroundColor: Colors.bg,
    borderRadius: 20,
    paddingTop: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  yourLabel: {
    fontSize: 9,
    color: Colors.muted,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    marginBottom: 6,
    paddingHorizontal: 4,
  },
});
