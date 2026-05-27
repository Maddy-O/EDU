import React, { useEffect, useRef } from 'react';
import { View, Pressable, Text, Animated, Easing } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';

interface TabMeta {
  icon: keyof typeof Ionicons.glyphMap;
  iconActive: keyof typeof Ionicons.glyphMap;
  label: string;
}

// Visible tabs only — leaderboard is mounted but href:null'd in the
// layout. Order = left → right (Home in the centre).
const TABS_BY_NAME: Record<string, TabMeta> = {
  practice: {
    icon: 'barbell-outline',
    iconActive: 'barbell',
    label: 'Practice',
  },
  mock: {
    icon: 'document-text-outline',
    iconActive: 'document-text',
    label: 'Mocks',
  },
  index: {
    icon: 'home-outline',
    iconActive: 'home',
    label: 'Home',
  },
  progress: {
    icon: 'stats-chart-outline',
    iconActive: 'stats-chart',
    label: 'Progress',
  },
  profile: {
    icon: 'person-outline',
    iconActive: 'person',
    label: 'Profile',
  },
};

const VISIBLE_ORDER = ['practice', 'mock', 'index', 'progress', 'profile'];

// Bar geometry — kept SHORT on purpose so the active pill pops above
// the bar's top edge instead of crowding the inside.
const BAR_HEIGHT = 64;
const PILL_SIZE = 56;
// How much of the pill sits ABOVE the bar's top edge (pure spill-out).
const PILL_LIFT = 26;

// ─── Single tab cell ─────────────────────────────────────────────────────────

function TabCell({
  meta,
  focused,
  onPress,
}: {
  meta: TabMeta;
  focused: boolean;
  onPress: () => void;
}) {
  // Drives the focused → unfocused crossfade and lift.
  const progress = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(progress, {
      toValue: focused ? 1 : 0,
      useNativeDriver: true,
      friction: 7,
      tension: 90,
    }).start();
  }, [focused, progress]);

  // Pill (active): scale + lift in from below.
  const pillScale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.6, 1],
  });
  const pillTranslate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [4, -PILL_LIFT],
  });
  const pillOpacity = progress;

  // Inactive icon: subtle fade out and tiny shift down when focused.
  const inactiveOpacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0],
  });
  const inactiveTranslate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 8],
  });

  // Label colour crossfades from muted → primary.
  const labelColor = focused ? Colors.primary : Colors.muted;
  const labelWeight = focused ? '700' : '600';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={meta.label}
      accessibilityState={focused ? { selected: true } : {}}
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-end',
        height: BAR_HEIGHT,
        // Let the raised pill draw outside the bar's top edge.
        overflow: 'visible',
      }}
    >
      {/* Inactive icon (rendered always, faded out when focused) */}
      <Animated.View
        pointerEvents="none"
        style={{
          opacity: inactiveOpacity,
          transform: [{ translateY: inactiveTranslate }],
          alignItems: 'center',
          marginBottom: 6,
        }}
      >
        <Ionicons name={meta.icon} size={22} color={Colors.muted} />
      </Animated.View>

      {/* Active raised pill — absolutely positioned so it spills out
          above the bar boundary. */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          opacity: pillOpacity,
          transform: [
            { translateY: pillTranslate },
            { scale: pillScale },
          ],
        }}
      >
        <View
          style={{
            width: PILL_SIZE,
            height: PILL_SIZE,
            borderRadius: PILL_SIZE / 2,
            backgroundColor: Colors.primary,
            alignItems: 'center',
            justifyContent: 'center',
            // Ring of bg colour around the pill for a "punched out" look
            borderWidth: 4,
            borderColor: Colors.bg,
            shadowColor: Colors.primary,
            shadowOpacity: 0.4,
            shadowOffset: { width: 0, height: 8 },
            shadowRadius: 12,
            elevation: 10,
          }}
        >
          <Ionicons name={meta.iconActive} size={22} color="#FFFFFF" />
        </View>
      </Animated.View>

      {/* Label sits at the bottom edge */}
      <Text
        style={{
          fontSize: 10,
          fontWeight: labelWeight,
          color: labelColor,
          marginBottom: 2,
        }}
      >
        {meta.label}
      </Text>
    </Pressable>
  );
}

// ─── Bar ─────────────────────────────────────────────────────────────────────

export function FloatingTabBar({ state, navigation }: BottomTabBarProps) {
  const routeIndexByName = new Map<string, number>(
    state.routes.map((r, i) => [r.name, i]),
  );

  return (
    // Outer wrapper has overflow:'visible' so raised pills spill out.
    <View
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        // Room for the lifted pill above the bar's top edge.
        paddingTop: PILL_LIFT + 4,
        backgroundColor: 'transparent',
        // iOS: overflow visible; Android: still works because we use
        // absolute positioning on the pill, not clipping.
        overflow: 'visible',
      }}
      pointerEvents="box-none"
    >
      <View
        style={{
          height: BAR_HEIGHT,
          marginHorizontal: 12,
          backgroundColor: Colors.card,
          borderRadius: 20,
          paddingBottom: 8,
          shadowColor: '#1C1428',
          shadowOpacity: 0.1,
          shadowOffset: { width: 0, height: 4 },
          shadowRadius: 14,
          elevation: 12,
          flexDirection: 'row',
          overflow: 'visible',
        }}
      >
        {VISIBLE_ORDER.map((name) => {
          const meta = TABS_BY_NAME[name];
          const routeIdx = routeIndexByName.get(name);
          if (!meta || routeIdx === undefined) return null;
          const focused = state.index === routeIdx;
          const route = state.routes[routeIdx];

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          return (
            <TabCell
              key={route.key}
              meta={meta}
              focused={focused}
              onPress={onPress}
            />
          );
        })}
      </View>
    </View>
  );
}

// Pacify the unused Easing import warning — used by spring under
// the hood but Animated.spring doesn't need it explicitly.
void Easing;
