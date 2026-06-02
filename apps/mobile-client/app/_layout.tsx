import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import 'react-native-reanimated';

import { AuthProvider } from '@/contexts/AuthContext';
import { RideProvider } from '@/contexts/RideContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Palette } from '@/constants/theme';

// Keep splash visible while we check onboarding status
SplashScreen.preventAutoHideAsync();

const UpjunooLightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Palette.primary,
    background: '#FFFFFF',
    card: '#FFFFFF',
    text: Palette.gray800,
    border: Palette.gray200,
  },
};

const UpjunooDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Palette.primaryMedium,
    background: '#0A0A0A',
    card: '#1A1D1E',
    text: '#ECEDEE',
    border: '#2A2D2E',
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      // In a real app, check AsyncStorage for onboarding completion
      // For the mockup, always show onboarding first
      setIsReady(true);
      try {
        await SplashScreen.hideAsync();
      } catch {
        // Splash screen may not be registered (e.g. Expo Go hot reload)
      }
    }
    prepare();
  }, []);

  if (!isReady) return null;

  return (
    <AuthProvider>
      <RideProvider>
        <ThemeProvider value={colorScheme === 'dark' ? UpjunooDarkTheme : UpjunooLightTheme}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="onboarding" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="(services)" />
            <Stack.Screen name="profile" />
            <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
          </Stack>
          <StatusBar style="auto" />
        </ThemeProvider>
      </RideProvider>
    </AuthProvider>
  );
}
