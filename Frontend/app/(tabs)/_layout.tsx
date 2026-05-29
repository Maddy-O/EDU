import React from 'react';
import { View, Pressable, StyleSheet, Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Strings } from '@/constants/strings';

const ACTIVE = '#6366f1';
const INACTIVE = 'rgba(255,255,255,0.38)';

type IconName = keyof typeof Ionicons.glyphMap;

const TAB_ICONS: Record<string, [IconName, IconName]> = {
  index:       ['home-outline',          'home'],
  practice:    ['barbell-outline',       'barbell'],
  mock:        ['document-text-outline', 'document-text'],
  progress:    ['stats-chart-outline',   'stats-chart'],
  leaderboard: ['trophy-outline',        'trophy'],
  profile:     ['person-outline',        'person'],
};

function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  return (
    <View style={s.bar}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const icons = TAB_ICONS[route.name];
        if (!icons) return null;
        const [outline, filled] = icons;

        return (
          <Pressable
            key={route.key}
            onPress={() => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            }}
            onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
            accessibilityRole="button"
            accessibilityState={focused ? { selected: true } : {}}
            style={s.item}
          >
            <View style={[s.pill, focused && s.pillActive]}>
              <Ionicons
                name={focused ? filled : outline}
                size={26}
                color={focused ? ACTIVE : INACTIVE}
              />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index"       options={{ title: Strings.tabs.home }} />
      <Tabs.Screen name="practice"    options={{ title: Strings.tabs.practice }} />
      <Tabs.Screen name="mock"        options={{ title: Strings.mock.title }} />
      <Tabs.Screen name="progress"    options={{ title: Strings.tabs.progress }} />
      <Tabs.Screen name="leaderboard" options={{ title: Strings.tabs.leaderboard }} />
      <Tabs.Screen name="profile"     options={{ title: Strings.tabs.profile }} />
    </Tabs>
  );
}

const s = StyleSheet.create({
  bar: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    height: 66,
    borderRadius: 26,
    backgroundColor: 'rgba(17,17,24,0.94)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    ...Platform.select({
      web: { boxShadow: '0px 8px 24px rgba(0,0,0,0.28)' } as object,
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.28,
        shadowRadius: 24,
        elevation: 12,
      },
    }),
  },
  item: {
    flex: 1,
    height: 66,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    width: 50,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: {
    backgroundColor: 'rgba(99,102,241,0.18)',
  },
});
