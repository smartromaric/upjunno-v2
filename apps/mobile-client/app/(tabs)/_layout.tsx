import React from 'react';
import { Platform } from 'react-native';
import { Palette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

// Use native tabs for iOS 26 liquid glass, fallback for older/Android
let useNativeTabs = false;
let NativeTabsModule: any = null;

try {
  NativeTabsModule = require('expo-router/unstable-native-tabs');
  useNativeTabs = true;
} catch {
  useNativeTabs = false;
}

function NativeTabLayout() {
  const { NativeTabs, Icon, Label, Badge } = NativeTabsModule;

  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <Label>Accueil</Label>
        <Icon sf="house.fill" md="home" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="activity">
        <Label>Activité</Label>
        <Icon sf="clock.fill" md="schedule" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="notifications">
        <Label>Notifs</Label>
        <Icon sf="bell.fill" md="notifications" />
        <Badge>2</Badge>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profile">
        <Label>Profil</Label>
        <Icon sf="person.fill" md="person" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="explore" hidden />
    </NativeTabs>
  );
}

function JSTabLayout() {
  const { Tabs } = require('expo-router');
  const { Ionicons } = require('@expo/vector-icons');
  const { View, StyleSheet } = require('react-native');
  const { HapticTab } = require('@/components/haptic-tab');
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarActiveTintColor: Palette.primary,
        tabBarInactiveTintColor: isDark ? '#687076' : Palette.gray400,
        tabBarStyle: {
          backgroundColor: isDark ? '#0A0A0A' : Palette.white,
          borderTopWidth: 0.5,
          borderTopColor: isDark ? '#2A2D2E' : Palette.gray200,
          height: Platform.OS === 'ios' ? 88 : 68,
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 28 : 12,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color, focused }: any) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="activity"
        options={{
          title: 'Activité',
          tabBarIcon: ({ color, focused }: any) => (
            <Ionicons name={focused ? 'time' : 'time-outline'} size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: 'Notifs',
          tabBarIcon: ({ color, focused }: any) => (
            <View>
              <Ionicons name={focused ? 'notifications' : 'notifications-outline'} size={24} color={color} />
              <View style={{
                position: 'absolute', top: -2, right: -4,
                width: 8, height: 8, borderRadius: 4,
                backgroundColor: Palette.error, borderWidth: 1.5, borderColor: Palette.white,
              }} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, focused }: any) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}

export default function TabLayout() {
  if (useNativeTabs) {
    return <NativeTabLayout />;
  }
  return <JSTabLayout />;
}
