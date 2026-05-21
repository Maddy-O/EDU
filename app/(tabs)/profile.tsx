import React from 'react';
import { View, Text, ScrollView, Pressable, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/stores/authStore';
import { useLogout } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { useUiStore } from '@/stores/uiStore';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Colors } from '@/constants/colors';
import { Strings } from '@/constants/strings';

interface MenuRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}

function MenuRow({ icon, label, onPress }: MenuRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={label}
      className="flex-row items-center py-3 border-b border-muted/10"
    >
      <Ionicons name={icon} size={20} color={Colors.muted} />
      <Text className="flex-1 text-base text-text ml-3">{label}</Text>
      <Ionicons name="chevron-forward" size={16} color={Colors.muted} />
    </Pressable>
  );
}

export default function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const { theme, resolvedTheme } = useTheme();
  const setTheme = useUiStore((s) => s.setTheme);

  if (!user) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center px-4">
        <Text className="text-lg font-semibold text-text mb-2">Not signed in</Text>
        <Button
          label={Strings.auth.signIn}
          onPress={() => router.replace('/(auth)/login')}
          fullWidth
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4 pt-4 mb-4">
          <Text className="text-2xl font-bold text-text">{Strings.tabs.profile}</Text>
        </View>

        {/* User card */}
        <Card className="mx-4 mb-4 items-center">
          <View className="w-16 h-16 rounded-full bg-primary/20 items-center justify-center mb-3">
            <Ionicons name="person" size={32} color={Colors.primary} />
          </View>
          <Text className="text-lg font-bold text-text">{user.name}</Text>
          <Text className="text-sm text-primary font-medium">@{user.username}</Text>
          <Text className="text-sm text-muted mt-1">{user.email}</Text>
          <View className="flex-row gap-4 mt-3">
            <View className="items-center">
              <Text className="text-base font-bold text-text">Class {user.class}</Text>
              <Text className="text-xs text-muted">Class</Text>
            </View>
            <View className="w-px bg-border" />
            <View className="items-center">
              <Text className="text-base font-bold text-text capitalize">{user.plan}</Text>
              <Text className="text-xs text-muted">Plan</Text>
            </View>
          </View>
        </Card>

        {/* School + city info */}
        <Card className="mx-4 mb-4">
          <View className="flex-row items-center py-2">
            <Ionicons name="school-outline" size={18} color={Colors.muted} />
            <Text className="text-sm text-text ml-3">{user.school_name}</Text>
          </View>
          <View className="flex-row items-center py-2">
            <Ionicons name="location-outline" size={18} color={Colors.muted} />
            <Text className="text-sm text-text ml-3">{user.city}</Text>
          </View>
        </Card>

        {/* Theme toggle */}
        <Card className="mx-4 mb-4">
          <Text className="text-xs font-semibold text-muted uppercase tracking-wide mb-3">Appearance</Text>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <Ionicons
                name={resolvedTheme === 'dark' ? 'moon-outline' : 'sunny-outline'}
                size={20}
                color={Colors.primary}
              />
              <Text className="text-base text-text font-medium">Dark Mode</Text>
            </View>
            <Switch
              value={theme === 'dark'}
              onValueChange={(val) => setTheme(val ? 'dark' : 'light')}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              thumbColor={Colors.card}
              accessibilityLabel="Toggle dark mode"
            />
          </View>
        </Card>

        {/* Settings menu */}
        <Card className="mx-4 mb-4">
          <MenuRow icon="create-outline" label="Edit Profile" onPress={() => router.push('/edit-profile')} />
          <MenuRow
            icon="notifications-outline"
            label="Notifications"
            onPress={() => Alert.alert('Notifications', 'Push notifications are coming in the next update.')}
          />
          <MenuRow
            icon="help-circle-outline"
            label="Help & Support"
            onPress={() => Alert.alert('Help & Support', 'For support, email us at support@abhyas.in')}
          />
        </Card>

        <View className="mx-4">
          <Button
            label={Strings.auth.logout}
            onPress={logout}
            variant="outline"
            fullWidth
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
