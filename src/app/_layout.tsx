import { DarkTheme, DefaultTheme, ThemeProvider, Slot, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { useEffect, useState } from 'react';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { initAuth } from '@/api/client';
import { isAuthenticated } from '@/session/storage';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const segments = useSegments();
  const [isLoading, setIsLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  const inAuthGroup = segments[0] === '(auth)';

  // Re-check auth status whenever route segments change (e.g. after login/logout)
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await initAuth();
        const auth = await isAuthenticated();
        if (mounted) {
          setAuthenticated(auth);
        }
      } catch {
        if (mounted) setAuthenticated(false);
      } finally {
        if (mounted) {
          setAuthChecked(true);
          setIsLoading(false);
          try {
            await SplashScreen.hideAsync();
          } catch {
            // Splash screen already hidden
          }
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, [segments]);

  useEffect(() => {
    if (!authChecked || isLoading) return;

    if (authenticated && inAuthGroup) {
      router.replace('/');
    } else if (!authenticated && !inAuthGroup) {
      router.replace('/(auth)/login');
    }
  }, [authChecked, authenticated, isLoading, inAuthGroup, router]);

  if (isLoading) {
    return (
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <AnimatedSplashOverlay />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      {inAuthGroup ? <Slot /> : <AppTabs />}
    </ThemeProvider>
  );
}
