# PRD 08: Push Notifications

## Overview

Push notifications keep users informed about game activity. Notifications are sent when:

1. A player is accepted into a game
2. A game is cancelled by the host
3. Local reminder 1 hour before game starts

**Platform:** iOS only (Android channel ready for future support)

---

## Prerequisites

- PRD 01 completed (database with `push_tokens` table)
- PRD 07 completed (game participation flow)
- Physical iOS device for testing
- EAS projectId configured in app.json

---

## User Stories

1. **As a player**, I want to receive a notification when I'm accepted into a game
2. **As an accepted player**, I want to receive a notification when the game is cancelled
3. **As an accepted player**, I want a reminder 1 hour before the game starts
4. **As a player**, I want to tap a notification and go directly to the game details
5. **As a user**, I want the app to request notification permissions on login

---

## Architecture

### Flow Diagram

```mermaid
flowchart TD
    A[App Launch] --> B{User Authenticated?}
    B -->|No| C[Wait for Auth]
    B -->|Yes| D[Request Permission]
    C --> B

    D --> E{Permission Granted?}
    E -->|No| F[Log Warning]
    E -->|Yes| G[Get Expo Push Token]

    G --> H[Save Token to Supabase]
    H --> I[Token Ready]

    subgraph Events
        J[Host Accepts Player] --> K[Send Push: "You're in!"]
        L[Host Cancels Game] --> M[Send Push to All Participants]
        N[Player Accepted] --> O[Schedule Local Reminder]
    end

    subgraph DeepLink
        P[Notification Tapped] --> Q{App State?}
        Q -->|Running| R[Navigate to Game]
        Q -->|Killed| S[Cold Start Handler]
        S --> R
    end
```

---

## Notification Types

### 1. Player Accepted

Sent immediately when game host accepts a join request.

```typescript
{
  title: "You're in!",
  body: "You've been accepted to {game.title}",
  data: { gameId: "{game.id}", type: "player_accepted" },
  sound: "default"
}
```

**Trigger:** `useAcceptRequest` mutation success

### 2. Game Cancelled

Sent to all accepted participants when host cancels.

```typescript
{
  title: "Game Cancelled",
  body: "{game.title} has been cancelled",
  data: { gameId: "{game.id}", type: "game_cancelled" },
  sound: "default"
}
```

**Trigger:** `useCancelGame` mutation success

### 3. Game Reminder (Local)

Scheduled locally when player is accepted, fires 1 hour before game.

```typescript
{
  title: "{game.title} starts in 1 hour!",
  body: "Get ready at {game.location_name}",
  data: { gameId: "{game.id}", type: "game_reminder" },
  sound: true
}
```

**Trigger:** Scheduled via `scheduleGameReminder()` after acceptance

---

## Components

### NotificationProvider

**File:** `/providers/NotificationProvider.tsx`

Wraps the app and handles:

- Notification permission request on auth
- Push token registration and rotation
- Notification tap response (deep linking)
- Cold start handling (app opened via notification)

**Props:**

```typescript
interface NotificationProviderProps {
  children: React.ReactNode;
}
```

**Key Effects:**

| Effect                         | Purpose                         |
| ------------------------------ | ------------------------------- |
| `useLastNotificationResponse`  | Handle cold start deep linking  |
| Notification received listener | Log foreground notifications    |
| Notification response listener | Handle notification taps        |
| Token registration             | Request permission + save token |
| Token rotation listener        | Update token when rotated       |

---

## Data Layer

### API Functions

**File:** `/lib/queries/api/pushTokens.ts`

| Function                                   | Purpose                              |
| ------------------------------------------ | ------------------------------------ |
| `savePushToken(token, platform)`           | Save/update token for current user   |
| `deletePushToken(token)`                   | Delete token on sign out             |
| `getUserPushTokens(userId)`                | Get all tokens for a user            |
| `getPushTokensForUsers(userIds)`           | Get tokens for multiple users        |
| `getPushTokensForGameParticipants(gameId)` | Get tokens for accepted participants |

### Notification Service

**File:** `/lib/notifications.ts`

**Permission & Token:**

| Function                           | Purpose                 |
| ---------------------------------- | ----------------------- |
| `requestNotificationPermissions()` | Request iOS permissions |
| `getExpoPushToken()`               | Get device push token   |

**Scheduling:**

| Function                             | Purpose                    |
| ------------------------------------ | -------------------------- |
| `scheduleGameReminder(game)`         | Schedule 1-hour reminder   |
| `cancelGameReminder(notificationId)` | Cancel scheduled reminder  |
| `getAllScheduledNotifications()`     | List scheduled (debugging) |
| `cancelAllNotifications()`           | Cancel all scheduled       |

**Sending:**

| Function                                               | Purpose                      |
| ------------------------------------------------------ | ---------------------------- |
| `sendPushNotifications(messages)`                      | Send via Expo Push Service   |
| `sendAcceptedNotification(token, title, gameId)`       | Send acceptance notification |
| `sendGameCancelledNotification(tokens, title, gameId)` | Send cancellation to all     |

---

## Database

### push_tokens Table

| Column     | Type        | Description         |
| ---------- | ----------- | ------------------- |
| id         | UUID        | Primary key         |
| user_id    | UUID        | FK to profiles      |
| token      | TEXT        | Expo push token     |
| platform   | TEXT        | 'ios' or 'android'  |
| created_at | TIMESTAMPTZ | Token creation time |

**Unique Constraint:** `(user_id, token)`

**RLS Policy:**

```sql
-- Users can manage their own tokens
CREATE POLICY "Users can manage own push tokens"
ON push_tokens FOR ALL
USING (auth.uid() = user_id);

-- Service can read tokens for sending
CREATE POLICY "Service can read tokens for sending"
ON push_tokens FOR SELECT
USING (true);
```

---

## Integration Points

### Accept Request Flow

When host accepts a player request:

```typescript
// In useAcceptRequest mutation
onSuccess: async () => {
  // 1. Get accepted player's push token
  const tokens = await getUserPushTokens(participantUserId);

  // 2. Send acceptance notification
  if (tokens.length > 0) {
    await sendAcceptedNotification(tokens[0].token, game.title, gameId);
  }

  // 3. Schedule reminder for accepted player
  await scheduleGameReminder(game);
};
```

### Cancel Game Flow

When host cancels a game:

```typescript
// In useCancelGame mutation
onSuccess: async () => {
  // 1. Get all accepted participants' push tokens
  const tokens = await getPushTokensForGameParticipants(gameId);

  // 2. Send cancellation notification to all
  await sendGameCancelledNotification(tokens, game.title, gameId);
};
```

### Sign Out Flow

When user signs out:

```typescript
// In signOut action
const token = await getExpoPushToken();
if (token) {
  await deletePushToken(token);
}
```

---

## Deep Linking

### Notification Tap → Game Details

All notification types include `gameId` in data payload.

**Running App:**

```typescript
Notifications.addNotificationResponseReceivedListener((response) => {
  const { gameId } = response.notification.request.content.data;
  if (gameId) {
    router.push(`/hangout/${gameId}`);
  }
});
```

**Cold Start (App Killed):**

```typescript
const lastNotificationResponse = Notifications.useLastNotificationResponse();

useEffect(() => {
  if (lastNotificationResponse) {
    const { gameId } =
      lastNotificationResponse.notification.request.content.data;
    if (gameId) {
      setTimeout(() => router.push(`/hangout/${gameId}`), 100);
    }
  }
}, [lastNotificationResponse]);
```

---

## Configuration

### Notification Handler

Set at module level in `/lib/notifications.ts`:

```typescript
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});
```

### EAS Project ID

Required in `app.json`:

```json
{
  "expo": {
    "extra": {
      "eas": {
        "projectId": "your-project-id"
      }
    }
  }
}
```

---

## Files Summary

### Create

| File                                  | Purpose                                 |
| ------------------------------------- | --------------------------------------- |
| `/providers/NotificationProvider.tsx` | Notification initialization & listeners |
| `/lib/queries/api/pushTokens.ts`      | Push token Supabase API                 |
| `/lib/notifications.ts`               | Notification utilities & sending        |

### Modify

| File                                | Changes                        |
| ----------------------------------- | ------------------------------ |
| `/app/_layout.tsx`                  | Wrap with NotificationProvider |
| `/hooks/queries/useParticipants.ts` | Send push on accept            |
| `/hooks/queries/useGameDetails.ts`  | Send push on cancel            |
| `/stores/authStore.ts`              | Delete token on sign out       |

---

## Dependencies

```bash
npx expo install expo-notifications expo-device expo-constants
```

---

## Acceptance Criteria

- [x] Notification permission requested on first login
- [x] Push token stored in Supabase when granted
- [x] Push notification sent when player is accepted
- [x] Push notification sent when game is cancelled
- [x] Local reminder scheduled when player is accepted
- [x] Reminder fires 1 hour before game
- [x] Tapping notification opens game details
- [x] Cold start deep linking works
- [x] No reminder scheduled for past games
- [x] Token rotation handled correctly
- [x] Token deleted on sign out
- [ ] No TypeScript errors

---

## Testing Requirements

**Device:** Physical iOS device required (simulator doesn't support push)

**Scenarios:**

1. Fresh install → permission prompt appears
2. Grant permission → token saved to Supabase
3. Join request accepted → push notification received
4. Accept into game → local reminder scheduled
5. Wait for reminder time → notification fires
6. Game cancelled → all participants receive push
7. Tap notification (app running) → game details opens
8. Kill app → tap notification → app opens to game details
9. Sign out → token deleted from Supabase
