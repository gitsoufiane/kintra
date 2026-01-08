# PRD 08: Push Notifications

## Overview

Push notifications keep users informed about game activity, connections, and messages. Notifications are sent for:

**Game Events:**
1. A player is accepted into a game
2. A game is cancelled by the host
3. Local reminder 1 hour before game starts
4. Someone requests to join your game (NEW)

**Connection Events:**
5. Someone sends you a connection request (NEW)
6. Your connection request was accepted (NEW)

**Messaging Events:**
7. New message received (NEW)

**Platform:** iOS only (Android channel ready for future support)

---

## Prerequisites

- PRD 01 completed (database with `push_tokens` table)
- PRD 07 completed (game participation flow)
- PRD 10 completed (connections)
- PRD 11 completed (messaging)
- Physical iOS device for testing
- EAS projectId configured in app.json

---

## User Stories

1. **As a player**, I want to receive a notification when I'm accepted into a game
2. **As an accepted player**, I want to receive a notification when the game is cancelled
3. **As an accepted player**, I want a reminder 1 hour before the game starts
4. **As a game host**, I want to receive a notification when someone requests to join my game
5. **As a user**, I want to receive a notification when someone sends me a connection request
6. **As a user**, I want to receive a notification when my connection request is accepted
7. **As a user**, I want to receive a notification when I get a new message
8. **As a player**, I want to tap a notification and go directly to the relevant screen
9. **As a user**, I want the app to request notification permissions on login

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

    subgraph GameEvents[Game Events]
        J[Host Accepts Player] --> K[Send Push: "You're in!"]
        L[Host Cancels Game] --> M[Send Push to All Participants]
        N[Player Accepted] --> O[Schedule Local Reminder]
        P[User Requests to Join] --> Q[Send Push to Host: "New request!"]
    end

    subgraph ConnectionEvents[Connection Events]
        R[User Sends Connection] --> S[Send Push: "wants to connect"]
        T[User Accepts Connection] --> U[Send Push: "connected!"]
    end

    subgraph MessageEvents[Message Events]
        V[User Sends Message] --> W[Send Push: "New message"]
    end

    subgraph DeepLink[Deep Linking]
        X[Notification Tapped] --> Y{Notification Type?}
        Y -->|game_*| Z[Navigate to Game Details]
        Y -->|connection_*| AA[Navigate to People/Profile]
        Y -->|new_message| AB[Navigate to Conversation]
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
  data: {
    gameId: "{game.id}",
    type: "player_accepted"
  },
  sound: "default"
}
```

**Trigger:** `useAcceptRequest` mutation success

**Deep Link:** `/hangout/{gameId}`

---

### 2. Game Cancelled

Sent to all accepted participants when host cancels.

```typescript
{
  title: "Game Cancelled",
  body: "{game.title} has been cancelled",
  data: {
    gameId: "{game.id}",
    type: "game_cancelled"
  },
  sound: "default"
}
```

**Trigger:** `useCancelGame` mutation success

**Deep Link:** `/hangout/{gameId}`

---

### 3. Game Reminder (Local)

Scheduled locally when player is accepted, fires 1 hour before game.

```typescript
{
  title: "{game.title} starts in 1 hour!",
  body: "Get ready at {game.location_name}",
  data: {
    gameId: "{game.id}",
    type: "game_reminder"
  },
  sound: true
}
```

**Trigger:** Scheduled via `scheduleGameReminder()` after acceptance

**Deep Link:** `/hangout/{gameId}`

---

### 4. New Join Request (NEW)

Sent to game host when someone requests to join their game.

```typescript
{
  title: "New join request",
  body: "{requester.display_name} wants to join {game.title}",
  data: {
    gameId: "{game.id}",
    requesterId: "{requester.id}",
    type: "join_request_received"
  },
  sound: "default"
}
```

**Trigger:** `useJoinGame` mutation success

**Deep Link:** `/my-hangouts` (Received Requests tab)

---

### 5. Connection Request Received (NEW)

Sent when someone sends you a connection request.

```typescript
{
  title: "New connection request",
  body: "{requester.display_name} wants to connect with you",
  data: {
    requesterId: "{requester.id}",
    type: "connection_request"
  },
  sound: "default"
}
```

**Trigger:** `useSendConnection` mutation success

**Deep Link:** `/profile/{requesterId}` or People tab with pending filter

---

### 6. Connection Accepted (NEW)

Sent when your connection request is accepted.

```typescript
{
  title: "Connection accepted!",
  body: "{user.display_name} accepted your connection request",
  data: {
    userId: "{user.id}",
    type: "connection_accepted"
  },
  sound: "default"
}
```

**Trigger:** `useRespondToConnection` mutation success (accept)

**Deep Link:** `/profile/{userId}`

---

### 7. New Message (NEW)

Sent when you receive a new message (and app is not foregrounded on that conversation).

```typescript
{
  title: "{sender.display_name}",
  body: "{message.content}", // Truncated to 100 chars
  data: {
    conversationId: "{conversation.id}",
    senderId: "{sender.id}",
    type: "new_message"
  },
  sound: "default"
}
```

**Trigger:** `useSendMessage` mutation success

**Deep Link:** `/messages/{conversationId}`

**Special Logic:**
- Don't send if recipient has the conversation screen open (foreground)
- Don't send for your own messages
- Truncate message content to 100 characters with "..." if longer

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
| `getGameCreatorPushTokens(gameId)`         | Get tokens for game host (NEW)       |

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

| Function                                               | Purpose                           |
| ------------------------------------------------------ | --------------------------------- |
| `sendPushNotifications(messages)`                      | Send via Expo Push Service        |
| `sendAcceptedNotification(token, title, gameId)`       | Send acceptance notification      |
| `sendGameCancelledNotification(tokens, title, gameId)` | Send cancellation to all          |
| `sendJoinRequestNotification(token, requester, game)`  | Send join request to host (NEW)   |
| `sendConnectionRequestNotification(token, requester)`  | Send connection request (NEW)     |
| `sendConnectionAcceptedNotification(token, user)`      | Send connection accepted (NEW)    |
| `sendNewMessageNotification(token, sender, message)`   | Send new message alert (NEW)      |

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

  // 4. Add participant to game conversation
  await addParticipantToGameConversation(gameId, participantUserId);
};
```

### Join Request Flow (NEW)

When user requests to join a game:

```typescript
// In useJoinGame mutation
onSuccess: async () => {
  // 1. Get game creator's push token
  const creatorTokens = await getGameCreatorPushTokens(gameId);

  // 2. Send notification to host
  if (creatorTokens.length > 0) {
    await sendJoinRequestNotification(
      creatorTokens[0].token,
      currentUser,
      game
    );
  }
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

### Connection Request Flow (NEW)

When user sends a connection request:

```typescript
// In useSendConnection mutation
onSuccess: async () => {
  // 1. Get receiver's push tokens
  const tokens = await getUserPushTokens(receiverId);

  // 2. Send connection request notification
  if (tokens.length > 0) {
    await sendConnectionRequestNotification(tokens[0].token, currentUser);
  }
};
```

### Connection Accept Flow (NEW)

When user accepts a connection request:

```typescript
// In useRespondToConnection mutation (accept)
onSuccess: async () => {
  // 1. Get requester's push tokens
  const tokens = await getUserPushTokens(requesterId);

  // 2. Send connection accepted notification
  if (tokens.length > 0) {
    await sendConnectionAcceptedNotification(tokens[0].token, currentUser);
  }
};
```

### Send Message Flow (NEW)

When user sends a message:

```typescript
// In useSendMessage mutation
onSuccess: async () => {
  // 1. Get other participants in conversation (excluding sender)
  const otherParticipants = await getOtherConversationParticipants(
    conversationId,
    currentUserId
  );

  // 2. Get their push tokens
  const tokens = await getPushTokensForUsers(
    otherParticipants.map(p => p.user_id)
  );

  // 3. Send message notification to each
  for (const token of tokens) {
    await sendNewMessageNotification(token.token, currentUser, message);
  }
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

### Notification Tap → Destination

All notification types include routing data in the payload.

**Running App:**

```typescript
Notifications.addNotificationResponseReceivedListener((response) => {
  const data = response.notification.request.content.data;

  switch (data.type) {
    case 'player_accepted':
    case 'game_cancelled':
    case 'game_reminder':
      router.push(`/hangout/${data.gameId}`);
      break;

    case 'join_request_received':
      router.push('/my-hangouts');
      // Optionally switch to "Received Requests" tab
      break;

    case 'connection_request':
    case 'connection_accepted':
      router.push(`/profile/${data.userId || data.requesterId}`);
      break;

    case 'new_message':
      router.push(`/messages/${data.conversationId}`);
      break;
  }
});
```

**Cold Start (App Killed):**

```typescript
const lastNotificationResponse = Notifications.useLastNotificationResponse();

useEffect(() => {
  if (lastNotificationResponse) {
    const data = lastNotificationResponse.notification.request.content.data;
    // Same routing logic as above, with setTimeout for navigation stability
    setTimeout(() => {
      // Route based on data.type
    }, 100);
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

| File                                | Changes                          |
| ----------------------------------- | -------------------------------- |
| `/app/_layout.tsx`                  | Wrap with NotificationProvider   |
| `/hooks/queries/useParticipants.ts` | Send push on accept, join        |
| `/hooks/queries/useGameDetails.ts`  | Send push on cancel              |
| `/hooks/queries/useConnections.ts`  | Send push on connect/accept      |
| `/hooks/queries/useMessages.ts`     | Send push on new message         |
| `/stores/authStore.ts`              | Delete token on sign out         |

---

## Dependencies

```bash
npx expo install expo-notifications expo-device expo-constants
```

---

## Acceptance Criteria

### Game Notifications
- [x] Notification permission requested on first login
- [x] Push token stored in Supabase when granted
- [x] Push notification sent when player is accepted
- [x] Push notification sent when game is cancelled
- [x] Local reminder scheduled when player is accepted
- [x] Reminder fires 1 hour before game
- [ ] Push notification sent to host when someone requests to join
- [x] Tapping game notification opens game details
- [x] Cold start deep linking works
- [x] No reminder scheduled for past games
- [x] Token rotation handled correctly
- [x] Token deleted on sign out

### Connection Notifications (NEW)
- [ ] Push notification sent when connection request received
- [ ] Push notification sent when connection accepted
- [ ] Tapping connection notification opens profile

### Message Notifications (NEW)
- [ ] Push notification sent when new message received
- [ ] Message preview truncated appropriately
- [ ] Tapping message notification opens conversation
- [ ] No notification sent for own messages

### General
- [ ] No TypeScript errors

---

## Testing Requirements

**Device:** Physical iOS device required (simulator doesn't support push)

**Scenarios:**

### Game Flow
1. Fresh install → permission prompt appears
2. Grant permission → token saved to Supabase
3. Request to join game → host receives notification
4. Join request accepted → player receives notification
5. Accept into game → local reminder scheduled
6. Wait for reminder time → notification fires
7. Game cancelled → all participants receive notification
8. Tap notification (app running) → appropriate screen opens
9. Kill app → tap notification → app opens to correct destination

### Connection Flow (NEW)
10. Send connection request → receiver gets notification
11. Accept connection → requester gets notification
12. Tap connection notification → opens profile

### Messaging Flow (NEW)
13. Send message → recipient gets notification
14. Tap message notification → opens conversation
15. Message while in foreground on conversation → no notification

### Cleanup
16. Sign out → token deleted from Supabase
