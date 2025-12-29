import "../global.css";

import { useEffect } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { PortalHost } from "@rn-primitives/portal";
import { View, ActivityIndicator, Appearance } from "react-native";
import { useAuthStore } from "../stores/authStore";
import { QueryProvider } from "@/providers/QueryProvider";
import { NotificationProvider } from "@/providers/NotificationProvider";

// Force light mode regardless of system settings
Appearance.setColorScheme("light");

export default function RootLayout() {
  const { session, initialized, initialize } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (!initialized) return;

    const inAuthGroup = segments[0] === "auth";

    if (session && inAuthGroup) {
      router.replace("/(tabs)");
    } else if (!session && !inAuthGroup) {
      router.replace("/auth/sign-in");
    }
  }, [session, initialized, segments, router]);

  if (!initialized) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <QueryProvider>
      <NotificationProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="auth" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="hangout" />
          <Stack.Screen name="settings" />
        </Stack>
        <StatusBar style="dark" />
        <PortalHost />
      </NotificationProvider>
    </QueryProvider>
  );
}
