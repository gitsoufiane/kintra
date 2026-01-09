import { Platform } from "react-native";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { Game } from "@/types";

// REQUIRED: Set notification handler for iOS to show notifications when app is foregrounded
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * Request notification permissions with iOS-specific options
 */
export async function requestNotificationPermissions(): Promise<string | null> {
  // Push notifications only work on physical devices
  if (!Device.isDevice) {
    console.log("Push notifications require a physical device");
    return null;
  }

  // Android channel setup (kept for future Android support)
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("game-reminders", {
      name: "Game Reminders",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      showBadge: true,
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
      },
    });
    return status;
  }

  return existingStatus;
}

/**
 * Get Expo push token for the device
 * Requires EAS projectId to be configured
 */
export async function getExpoPushToken(): Promise<string | null> {
  if (!Device.isDevice) {
    console.log("Push token requires a physical device");
    return null;
  }

  try {
    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ??
      Constants?.easConfig?.projectId;

    if (!projectId) {
      console.warn("EAS projectId not found - push notifications won't work");
      return null;
    }

    const { data: token } = await Notifications.getExpoPushTokenAsync({
      projectId,
    });

    return token;
  } catch (error) {
    console.error("Failed to get push token:", error);
    return null;
  }
}

/**
 * Schedule a local notification reminder 1 hour before game starts
 */
export async function scheduleGameReminder(game: Game): Promise<string | null> {
  const scheduledDate = new Date(game.scheduled_at);
  const reminderDate = new Date(scheduledDate.getTime() - 60 * 60 * 1000); // 1 hour before

  // Don't schedule if reminder time has already passed
  if (reminderDate <= new Date()) {
    console.log("Reminder time has passed, not scheduling");
    return null;
  }

  try {
    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title: `${game.title} starts in 1 hour!`,
        body: `Get ready at ${game.location_name}`,
        data: { gameId: game.id, type: "game_reminder" },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderDate,
      },
    });

    console.log(`Scheduled reminder for game ${game.id}: ${identifier}`);
    return identifier;
  } catch (error) {
    console.error("Failed to schedule game reminder:", error);
    return null;
  }
}

/**
 * Cancel a scheduled notification by its identifier
 */
export async function cancelGameReminder(
  notificationId: string,
): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    console.log(`Cancelled notification: ${notificationId}`);
  } catch (error) {
    console.error("Failed to cancel notification:", error);
  }
}

/**
 * Get all scheduled notifications (useful for debugging)
 */
export async function getAllScheduledNotifications(): Promise<
  Notifications.NotificationRequest[]
> {
  return Notifications.getAllScheduledNotificationsAsync();
}

/**
 * Cancel all scheduled notifications
 */
export async function cancelAllNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

// ============================================================
// Push Notification Sending (via Expo Push Notification Service)
// ============================================================

interface PushMessage {
  to: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  sound?: "default" | null;
}

/**
 * Send push notifications to multiple tokens via Expo's push service
 */
export async function sendPushNotifications(
  messages: PushMessage[],
): Promise<void> {
  if (messages.length === 0) return;

  try {
    const response = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Accept-Encoding": "gzip, deflate",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(messages),
    });

    const result = await response.json();
    console.log("Push notification result:", result);
  } catch (error) {
    console.error("Failed to send push notifications:", error);
  }
}

/**
 * Send notification when a player is accepted into a game
 */
export async function sendAcceptedNotification(
  pushToken: string,
  gameTitle: string,
  gameId: string,
): Promise<void> {
  await sendPushNotifications([
    {
      to: pushToken,
      title: "You're in!",
      body: `You've been accepted to ${gameTitle}`,
      data: { gameId, type: "player_accepted" },
      sound: "default",
    },
  ]);
}

/**
 * Send notification when a game is cancelled
 */
export async function sendGameCancelledNotification(
  pushTokens: string[],
  gameTitle: string,
  gameId: string,
): Promise<void> {
  if (pushTokens.length === 0) return;

  const messages: PushMessage[] = pushTokens.map((token) => ({
    to: token,
    title: "Game Cancelled",
    body: `${gameTitle} has been cancelled`,
    data: { gameId, type: "game_cancelled" },
    sound: "default",
  }));

  await sendPushNotifications(messages);
}

/**
 * Send notification when someone requests to join a game
 */
export async function sendJoinRequestNotification(
  pushToken: string,
  requesterName: string,
  gameTitle: string,
  gameId: string,
  requesterId: string,
): Promise<void> {
  await sendPushNotifications([
    {
      to: pushToken,
      title: "New Join Request",
      body: `${requesterName} wants to join ${gameTitle}`,
      data: { gameId, requesterId, type: "join_request_received" },
      sound: "default",
    },
  ]);
}

/**
 * Send notification when someone sends a connection request
 */
export async function sendConnectionRequestNotification(
  pushToken: string,
  requesterName: string,
  requesterId: string,
): Promise<void> {
  await sendPushNotifications([
    {
      to: pushToken,
      title: "New Connection Request",
      body: `${requesterName} wants to connect with you`,
      data: { requesterId, type: "connection_request" },
      sound: "default",
    },
  ]);
}

/**
 * Send notification when a connection request is accepted
 */
export async function sendConnectionAcceptedNotification(
  pushToken: string,
  acceptorName: string,
  acceptorId: string,
): Promise<void> {
  await sendPushNotifications([
    {
      to: pushToken,
      title: "Connection Accepted",
      body: `${acceptorName} accepted your connection request`,
      data: { userId: acceptorId, type: "connection_accepted" },
      sound: "default",
    },
  ]);
}

/**
 * Send notification when a new message is received
 */
export async function sendNewMessageNotification(
  pushTokens: string[],
  senderName: string,
  messagePreview: string,
  conversationId: string,
  senderId: string,
): Promise<void> {
  if (pushTokens.length === 0) return;

  // Truncate message preview if too long
  const preview =
    messagePreview.length > 100
      ? messagePreview.substring(0, 97) + "..."
      : messagePreview;

  const messages: PushMessage[] = pushTokens.map((token) => ({
    to: token,
    title: senderName,
    body: preview,
    data: { conversationId, senderId, type: "new_message" },
    sound: "default",
  }));

  await sendPushNotifications(messages);
}
