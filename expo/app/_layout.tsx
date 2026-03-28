import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useFonts } from "expo-font";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { useColorScheme, Platform } from "react-native";
import * as Notifications from 'expo-notifications';
import { ErrorBoundary } from "./error-boundary";
import { useThemeStore } from "@/store/theme-store";
import { useGoalsStore } from "@/store/goals-store";
import { configureNotifications, handleNotificationResponse } from "@/utils/notifications";

export const unstable_settings = {
  initialRouteName: "(tabs)",
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

// Configure notifications
if (Platform.OS !== 'web') {
  configureNotifications();
  
  // Set up notification response handler
  Notifications.setNotificationCategoryAsync('goal', [
    {
      identifier: 'view',
      buttonTitle: 'View Goal',
      options: {
        isDestructive: false,
        isAuthenticationRequired: false,
      },
    },
  ]);
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    ...FontAwesome.font,
  });
  
  const colorScheme = useColorScheme();
  const { setIsSystemDark } = useThemeStore();
  const { isFirstLaunch } = useGoalsStore();
  const router = useRouter();
  const segments = useSegments();

  // Update system dark mode status
  useEffect(() => {
    setIsSystemDark(colorScheme === 'dark');
  }, [colorScheme, setIsSystemDark]);
  
  // Check if user is on onboarding or main app
  useEffect(() => {
    if (!loaded) return;
    
    const inAuthGroup = segments[0] === "(onboarding)";
    
    if (isFirstLaunch && !inAuthGroup) {
      // Redirect to onboarding
      router.replace("/(onboarding)");
    } else if (!isFirstLaunch && inAuthGroup) {
      // Redirect to main app
      router.replace("/(tabs)");
    }
  }, [loaded, isFirstLaunch, segments, router]);

  // Set up notification response handler
  useEffect(() => {
    if (Platform.OS !== 'web') {
      const subscription = Notifications.addNotificationResponseReceivedListener(handleNotificationResponse);
      return () => subscription.remove();
    }
  }, []);

  useEffect(() => {
    if (error) {
      console.error(error);
      throw error;
    }
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <ErrorBoundary>
      <RootLayoutNav />
    </ErrorBoundary>
  );
}

function RootLayoutNav() {
  return (
    <Stack>
      <Stack.Screen name="(onboarding)" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="goal/[id]" options={{ headerShown: false }} />
    </Stack>
  );
}