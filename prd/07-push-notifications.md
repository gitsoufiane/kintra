# PRD 07: Push Notifications (iOS)

## Overview

Add push notifications for game participants. The app sends push notifications when:
1. A player is accepted into a game
2. A game is cancelled by the host
3. Local reminder 1 hour before the game starts (for accepted players)

Tapping any notification opens the game details.

**Platform**: iOS only

## Prerequisites

- PRD 01-06 completed
- Game acceptance flow working
- Physical iOS device for testing
- EAS projectId configured

---

## User Stories

1. **As a player**, I want to receive a push notification when I'm accepted into a game
2. **As an accepted player**, I want to receive a push notification when the game is cancelled
3. **As an accepted player**, I want to receive a reminder 1 hour before the game starts
4. **As a player**, I want to tap a notification and go directly to the game details
5. **As a user**, I want the app to ask for notification permissions on first login

---

## Deliverables

### 1. Notification Service

**File:** `lib/notifications.ts`

- Set notification handler (required for iOS)
- Request iOS permissions with `allowAlert`, `allowBadge`, `allowSound`
- Get Expo push token using EAS projectId
- Schedule game reminder 1 hour before start
- Cancel scheduled notifications

### 2. Push Token Storage

**Table:** `push_tokens`

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | FK to profiles |
| token | TEXT | Expo push token |
| platform | TEXT | 'ios' |
| created_at | TIMESTAMPTZ | Token creation time |

### 3. Notification Provider

**File:** `providers/NotificationProvider.tsx`

- Initialize notifications on app mount
- Set up notification listeners
- Handle cold start (app opened via notification tap)
- Register push token when user authenticates

### 4. Reminder Scheduling

When player status becomes "accepted":
- Schedule local notification 1 hour before `game.scheduled_at`
- Include game title and location in notification
- Include `gameId` in data for deep linking

---

## Notification Types

### 1. Player Accepted

Sent when a game host accepts a player's join request.

```
Title: "You're in!"
Body: "You've been accepted to {game.title}"
Data: { gameId: "{game.id}", type: "player_accepted" }
```

### 2. Game Cancelled

Sent to all accepted participants when the host cancels a game.

```
Title: "Game Cancelled"
Body: "{game.title} has been cancelled"
Data: { gameId: "{game.id}", type: "game_cancelled" }
```

### 3. Game Reminder (Local)

Scheduled locally when player is accepted, fires 1 hour before game start.

```
Title: "{game.title} starts in 1 hour!"
Body: "Get ready at {game.location_name}"
Data: { gameId: "{game.id}", type: "game_reminder" }
```

---

## Files to Create

| File | Purpose |
|------|---------|
| `providers/NotificationProvider.tsx` | Notification initialization & listeners |
| `lib/queries/api/pushTokens.ts` | Push token Supabase API |

## Files to Modify

| File | Changes |
|------|---------|
| `lib/notifications.ts` | Add handler, permissions, scheduling, push sending functions |
| `app/_layout.tsx` | Wrap with NotificationProvider |
| `components/hangout/SentRequestCard.tsx` | Schedule reminder when accepted |
| `hooks/queries/useParticipants.ts` | Send push notification when accepting player |
| `hooks/queries/useGameDetails.ts` | Send push notification when cancelling game |
| `app/(tabs)/my-hangouts.tsx` | Pass participantUserId to acceptRequest |

---

## Acceptance Criteria

- [ ] Notification permission requested on first login
- [ ] Push token stored in Supabase when granted
- [ ] Push notification sent when player is accepted into a game
- [ ] Push notification sent to all participants when game is cancelled
- [ ] Local reminder scheduled when player is accepted
- [ ] Reminder fires 1 hour before game
- [ ] Tapping any notification opens game details
- [ ] Cold start deep linking works (app killed → tap notification → opens game)
- [ ] No reminder scheduled for past games

---

## Testing Requirements

- Must test on **physical iOS device** (simulator doesn't support push)
- Verify EAS projectId is configured in app.json
- Test scenarios:
  1. Fresh install → permission prompt appears
  2. Join request accepted → push notification received immediately
  3. Accept game → local reminder scheduled for 1 hour before
  4. Wait for reminder → notification appears
  5. Game cancelled → all participants receive push notification
  6. Tap any notification → game details opens
  7. Kill app → tap notification → app opens to game details
