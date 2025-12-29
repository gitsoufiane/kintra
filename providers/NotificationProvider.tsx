import React, { useEffect, useRef } from "react";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { Platform } from "react-native";

import { useAuthStore } from "@/stores/authStore";
import {
  requestNotificationPermissions,
  getExpoPushToken,
} from "@/lib/notifications";
import { savePushToken } from "@/lib/queries/api/pushTokens";

interface NotificationProviderProps {
  children: React.ReactNode;
}

export function NotificationProvider({ children }: NotificationProviderProps) {
  const router = useRouter();
  const { user, initialized } = useAuthStore();
  const notificationListener = useRef<Notifications.Subscription | null>(null);
  const responseListener = useRef<Notifications.Subscription | null>(null);

  // Handle cold start - when app is opened via notification tap while killed
  const lastNotificationResponse = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (lastNotificationResponse) {
      const data = lastNotificationResponse.notification.request.content.data;
      if (data?.gameId) {
        // Small delay to ensure navigation is ready
        setTimeout(() => {
          router.push(`/hangout/${data.gameId}`);
        }, 100);
      }
    }
  }, [lastNotificationResponse, router]);

  // Set up notification listeners for when app is running
  useEffect(() => {
    // Called when notification is received while app is in foreground
    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        console.log("Notification received:", notification.request.content);
      });

    // Called when user taps on a notification
    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const data = response.notification.request.content.data;
        if (data?.gameId) {
          router.push(`/hangout/${data.gameId}`);
        }
      });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, [router]);

  // Register push token when user is authenticated
  useEffect(() => {
    async function registerToken() {
      if (!initialized || !user) return;

      const status = await requestNotificationPermissions();
      if (status !== "granted") {
        console.log("Notification permission not granted");
        return;
      }

      const token = await getExpoPushToken();
      if (token) {
        const platform = Platform.OS as "ios" | "android";
        await savePushToken(token, platform);
      }
    }

    registerToken();
  }, [initialized, user]);

  // Listen for push token rotation (per Expo best practices)
  useEffect(() => {
    const subscription = Notifications.addPushTokenListener(async (token) => {
      // Token was rotated, update in database
      if (user) {
        const platform = Platform.OS as "ios" | "android";
        await savePushToken(token.data, platform);
        console.log("Push token rotated and saved");
      }
    });

    return () => subscription.remove();
  }, [user]);

  return <>{children}</>;
}
