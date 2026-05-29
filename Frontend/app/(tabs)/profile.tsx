import React from 'react';
import { View, Text, ScrollView, Pressable, Switch, Alert, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '@/stores/authStore';
import { useLogout } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { useUiStore } from '@/stores/uiStore';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';

function getInitials(name: string): string {
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// ─── MenuRow ──────────────────────────────────────────────────────────────────

interface MenuRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  destructive?: boolean;
}

function MenuRow({ icon, label, onPress, destructive }: MenuRowProps) {
  const color = destructive ? '#F97316' : Colors.muted;
  const textColor = destructive ? '#F97316' : Colors.text;
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={label}
      style={({ pressed }) => [s.menuRow, pressed && { opacity: 0.7 }]}
    >
      <View style={[s.menuIconWrap, destructive && { backgroundColor: 'rgba(249,115,22,0.12)' }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={[s.menuLabel, { color: textColor }]}>{label}</Text>
      {!destructive && <Ionicons name="chevron-forward" size={15} color={Colors.outlineVariant} />}
    </Pressable>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const { theme, resolvedTheme } = useTheme();
  const setTheme = useUiStore((s) => s.setTheme);

  if (!user) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text style={s.notSignedIn}>Not signed in</Text>
        <Button label={Strings.auth.signIn} onPress={() => router.replace('/(auth)/login')} fullWidth />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 96 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ──────────────────────────────────────────────────────── */}
        <View style={s.header}>
          <Text style={s.title}>{Strings.tabs.profile}</Text>
        </View>

        {/* ── Identity card ───────────────────────────────────────────────── */}
        <View style={s.card}>
          <LinearGradient
            colors={['#6366f1', '#8b5cf6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={s.avatarCircle}
          >
            <Text style={s.avatarText}>{getInitials(user.name)}</Text>
          </LinearGradient>
          <Text style={s.userName}>{user.name}</Text>
          <Text style={s.userHandle}>@{user.username}</Text>
          <Text style={s.userEmail}>{user.email}</Text>

          <View style={s.metaRow}>
            <View style={s.metaItem}>
              <Text style={s.metaValue}>Class {user.class}</Text>
              <Text style={s.metaLabel}>CBSE</Text>
            </View>
            <View style={s.metaDivider} />
            <View style={s.metaItem}>
              <Text style={[s.metaValue, { textTransform: 'capitalize' }]}>{user.plan}</Text>
              <Text style={s.metaLabel}>Plan</Text>
            </View>
          </View>
        </View>

        {/* ── School & location ───────────────────────────────────────────── */}
        <View style={[s.card, { flexDirection: 'column', paddingVertical: 8 }]}>
          <View style={s.infoRow}>
            <Ionicons name="school-outline" size={17} color={Colors.muted} />
            <Text style={s.infoText}>{user.school_name || 'School not set'}</Text>
          </View>
          <View style={[s.infoRow, { borderBottomWidth: 0 }]}>
            <Ionicons name="location-outline" size={17} color={Colors.muted} />
            <Text style={s.infoText}>{user.city || 'City not set'}</Text>
          </View>
        </View>

        {/* ── Appearance ──────────────────────────────────────────────────── */}
        <View style={s.card}>
          <Text style={s.sectionHead}>Appearance</Text>
          <View style={s.switchRow}>
            <View style={s.switchLeft}>
              <Ionicons
                name={resolvedTheme === 'dark' ? 'moon-outline' : 'sunny-outline'}
                size={18}
                color={Colors.primary}
              />
              <Text style={s.switchLabel}>Dark Mode</Text>
            </View>
            <Switch
              value={theme === 'dark'}
              onValueChange={(val) => setTheme(val ? 'dark' : 'light')}
              trackColor={{ false: 'rgba(255,255,255,0.12)', true: Colors.primaryContainer }}
              thumbColor={Colors.card}
              accessibilityLabel="Toggle dark mode"
            />
          </View>
        </View>

        {/* ── Account actions ─────────────────────────────────────────────── */}
        <View style={s.card}>
          <Text style={s.sectionHead}>Account</Text>
          <MenuRow icon="create-outline" label="Edit Profile" onPress={() => router.push('/edit-profile')} />
          <MenuRow
            icon="notifications-outline"
            label="Notifications"
            onPress={() => Alert.alert('Notifications', 'Push notifications are coming in the next update.')}
          />
          <MenuRow
            icon="help-circle-outline"
            label="Help & Support"
            onPress={() => Alert.alert('Help & Support', 'For support, email us at support@rankbyte.in')}
          />
          <MenuRow icon="log-out-outline" label="Sign Out" onPress={logout} destructive />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  header: { marginTop: 16, marginBottom: 20 },
  title: {
    fontSize: 26,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.7,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  avatarText: {
    color: '#fff',
    fontSize: 28,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.5,
  },
  userName: {
    fontSize: 18,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: -0.3,
    marginBottom: 3,
  },
  userHandle: {
    fontSize: 13,
    color: Colors.primary,
    fontFamily: 'Inter_500Medium',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 12,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
    marginBottom: 16,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.07)',
    width: '100%',
    justifyContent: 'center',
  },
  metaItem: { alignItems: 'center' },
  metaValue: {
    fontSize: 15,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 2,
  },
  metaLabel: {
    fontSize: 11,
    color: Colors.muted,
    fontFamily: 'Inter_400Regular',
  },
  metaDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
    width: '100%',
    gap: 12,
  },
  infoText: {
    fontSize: 14,
    color: Colors.text,
    fontFamily: 'Inter_400Regular',
  },
  sectionHead: {
    fontSize: 10,
    color: Colors.muted,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 14,
    alignSelf: 'flex-start',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  switchLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  switchLabel: {
    fontSize: 14,
    color: Colors.text,
    fontFamily: 'Inter_500Medium',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
    gap: 12,
  },
  menuIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  menuLabel: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  notSignedIn: {
    fontSize: 16,
    color: Colors.text,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 16,
  },
});
