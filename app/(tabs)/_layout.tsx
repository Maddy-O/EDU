import React from 'react';
import { Tabs } from 'expo-router';
import { FloatingTabBar } from '@/components/ui/FloatingTabBar';

// Five visible tabs in this left→right order, with Home in the middle
// (raised active indicator handled in FloatingTabBar):
//   Practice · Mocks · Home · Progress · Profile
//
// `leaderboard` is mounted but href:null'd so the route still exists
// (deep-linkable) but doesn't appear in the bar — the leaderboard is
// surfaced on Home / Progress instead.
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <FloatingTabBar {...props} />}
    >
      <Tabs.Screen name="practice" />
      <Tabs.Screen name="mock" />
      <Tabs.Screen name="index" />
      <Tabs.Screen name="progress" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="leaderboard" options={{ href: null }} />
    </Tabs>
  );
}
