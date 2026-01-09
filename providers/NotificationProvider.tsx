import React, { useEffect, useRef, useCallback } from "react";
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

// Notification data types
type NotificationData = {
  type?: string;
  gameId?: string;
  requesterId?: string;
  userId?: string;
  conversationId?: string;
  senderId?: string;
};

export function NotificationProvider({ children }: NotificationProviderProps) {
  const router = useRouter();
  const { user, initialized } = useAuthStore();
  const notificationListener = useRef<Notifications.Subscription | null>(null);
  const responseListener = useRef<Notifications.Subscription | null>(null);

  // Route to appropriate screen based on notification type
  const handleNotificationNavigation = useCallback(
    (data: NotificationData) => {
      const { type, gameId, requesterId, userId, conversationId } = data;

      switch (type) {
        case "join_request_received":
          // New join request - go to my hangouts
          router.push("/my-hangouts");
          break;

        case "connection_request":
          // Someone sent connection request - go to their profile
          if (requesterId) {
            router.push(`/profile/${requesterId}`);
          }
          break;

        case "connection_accepted":
          // Connection was accepted - go to acceptor's profile
          if (userId) {
            router.push(`/profile/${userId}`);
          }
          break;

        case "new_message":
          // New message - go to conversation
          if (conversationId) {
            router.push(`/messages/${conversationId}`);
          }
          break;

        case "player_accepted":
        case "game_reminder":
        case "game_cancelled":
          // Game-related notifications - go to game details
          if (gameId) {
            router.push(`/hangout/${gameId}`);
          }
          break;

        default:
          // Fallback: if gameId exists, navigate to game
          if (gameId) {
            router.push(`/hangout/${gameId}`);
          }
          break;
      }
    },
    [router],
  );

  // Handle cold start - when app is opened via notification tap while killed
  const lastNotificationResponse = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (lastNotificationResponse) {
      const data = lastNotificationResponse.notification.request.content
        .data as NotificationData;
      // Small delay to ensure navigation is ready
      setTimeout(() => {
        handleNotificationNavigation(data);
      }, 100);
    }
  }, [lastNotificationResponse, handleNotificationNavigation]);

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
        const data = response.notification.request.content
          .data as NotificationData;
        handleNotificationNavigation(data);
      });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, [handleNotificationNavigation]);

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
