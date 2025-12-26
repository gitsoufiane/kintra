# PRD 06: Game Details & Join

## Overview

Display full game details and enable the join request flow - users can request to join, and creators can accept/reject requests.

## Prerequisites

- PRD 01 completed (database, types)
- PRD 02 completed (profile components)
- PRD 03 completed (games store)

---

## User Stories

1. **As a user**, I want to see full game details before deciding to join
2. **As a user**, I want to see who created the game
3. **As a user**, I want to request to join a game
4. **As a user**, I want to see other accepted players
5. **As a game creator**, I want to see pending join requests
6. **As a game creator**, I want to accept or reject requests

---

## Deliverables

### 1. Game Detail Screen

**File: `/app/game/[id]/index.tsx`**

**Layout:**

```
┌─────────────────────────────┐
│  ←  Game Details             │
├─────────────────────────────┤
│  🎳 Sunday Bowling           │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│                              │
│  📅 Saturday, Dec 28         │
│     14:00                    │
│                              │
│  📍 Lucky Strike Lanes       │
│     [Open in Maps]           │
│                              │
│  📝 Description              │
│  Casual bowling session,     │
│  everyone welcome!           │
│                              │
├─────────────────────────────┤
│  👤 Organized by             │
│  ┌─────────────────────────┐│
│  │ [Avatar] John Doe       ││
│  └─────────────────────────┘│
├─────────────────────────────┤
│  👥 Players (3/4)            │
│  [Avatar][Avatar][Avatar]    │
├─────────────────────────────┤
│                              │
│  [   Request to Join   ]     │
│                              │
└─────────────────────────────┘
```

**Sections:**

1. Header with activity emoji and title
2. Date/time
3. Location with maps link
4. Description
5. Creator profile card
6. Accepted players avatars
7. Action button (context-dependent)

---

### 2. Action Button States

| State           | Button                        | Action                   |
| --------------- | ----------------------------- | ------------------------ |
| Not joined      | "Request to Join"             | Creates pending request  |
| Pending request | "Request Pending" (disabled)  | -                        |
| Accepted        | "You're In!" (disabled)       | -                        |
| Rejected        | "Request Declined" (disabled) | -                        |
| Game full       | "Game Full" (disabled)        | -                        |
| Creator         | "Manage Requests"             | Shows request management |
| Game cancelled  | "Game Cancelled" (disabled)   | -                        |
| Past game       | "Game Ended" (disabled)       | -                        |

---

### 3. Request to Join Flow (React Query with Optimistic Updates)

```typescript
// Using useJoinGame hook with optimistic update
const { mutate: joinGame, isPending } = useJoinGame(gameId);
const { data: status } = useParticipantStatus(gameId);

const handleJoinRequest = () => {
  joinGame(undefined, {
    onError: (error) => Alert.alert("Error", error.message),
  });
  // Button immediately shows "Request Pending" via optimistic update
};

// Status automatically updates in cache
// On error, rolls back to previous state
```

---

### 4. Manage Requests (Creator View)

**File: `/app/game/[id]/requests.tsx`**

**Layout:**

```
┌─────────────────────────────┐
│  ←  Join Requests            │
├─────────────────────────────┤
│  Pending (2)                 │
│  ┌─────────────────────────┐│
│  │ [Avatar] Jane Smith     ││
│  │ Requested 2h ago        ││
│  │ [Accept]  [Decline]     ││
│  └─────────────────────────┘│
├─────────────────────────────┤
│  Accepted (3)                │
│  [Avatar] [Avatar] [Avatar] │
├─────────────────────────────┤
│  Declined (1)                │
│  [Avatar] Tom Wilson         │
└─────────────────────────────┘
```

**Accept Request (React Query with Optimistic Update):**

```typescript
// Using useAcceptRequest hook
const { mutate: acceptRequest } = useAcceptRequest(gameId);

const handleAccept = (participantId: string) => {
  acceptRequest({ participantId });
  // Optimistically updates participant status and increments player count
  // Rolls back on error
};
```

**Decline Request (React Query with Optimistic Update):**

```typescript
// Using useRejectRequest hook
const { mutate: rejectRequest } = useRejectRequest(gameId);

const handleDecline = (participantId: string) => {
  rejectRequest({ participantId });
  // Optimistically updates participant status
  // Rolls back on error
};
```

**Database Functions:**

```sql
CREATE OR REPLACE FUNCTION increment_players(p_game_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE games
  SET current_players = current_players + 1,
      status = CASE
        WHEN current_players + 1 >= max_players THEN 'full'
        ELSE status
      END
  WHERE id = p_game_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION decrement_players(p_game_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE games
  SET current_players = GREATEST(current_players - 1, 1),
      status = CASE
        WHEN status = 'full' THEN 'open'
        ELSE status
      END
  WHERE id = p_game_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

### 5. Open in Maps

```typescript
import { Linking, Platform } from "react-native";

const openInMaps = (lat: number, lng: number, label: string) => {
  const url = Platform.select({
    ios: `maps:?q=${label}&ll=${lat},${lng}`,
    android: `geo:${lat},${lng}?q=${lat},${lng}(${label})`,
  });

  Linking.openURL(url);
};
```

---

### 6. Components

**File: `/components/game/CreatorCard.tsx`**

```typescript
interface CreatorCardProps {
  creator: Profile;
}
```

- Avatar + name
- Tappable (future: view profile)

**File: `/components/game/PlayerAvatars.tsx`**

```typescript
interface PlayerAvatarsProps {
  players: Profile[];
  max?: number;
}
```

- Row of avatar circles
- Overflow indicator (+X more)

**File: `/components/game/RequestCard.tsx`**

```typescript
interface RequestCardProps {
  participant: GameParticipant & { user: Profile };
  onAccept: () => void;
  onDecline: () => void;
}
```

---

### 7. Data Fetching (React Query)

```typescript
// Using useGameDetails hook
const { data: game, isLoading, error } = useGameDetails(gameId);

// game includes:
// - All game fields
// - game.creator (Profile)
// - game.participants (GameParticipant & { participant: Profile })[]

// Check current user's participation status
const { data: myStatus } = useParticipantStatus(gameId);
```

---

### 8. Navigation

**File: `/app/game/[id]/_layout.tsx`**

```typescript
export default function GameLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Game Details' }} />
      <Stack.Screen name="requests" options={{ title: 'Join Requests' }} />
      <Stack.Screen name="edit" options={{ title: 'Edit Game' }} />
    </Stack>
  );
}
```

---

## Files to Create

| File                                 | Purpose                     |
| ------------------------------------ | --------------------------- |
| `/app/game/[id]/index.tsx`           | Game detail screen          |
| `/app/game/[id]/requests.tsx`        | Manage requests screen      |
| `/app/game/[id]/_layout.tsx`         | Game stack layout           |
| `/components/game/CreatorCard.tsx`   | Creator profile card        |
| `/components/game/PlayerAvatars.tsx` | Player avatar row           |
| `/components/game/RequestCard.tsx`   | Join request card           |
| `/components/game/GameActions.tsx`   | Context-aware action button |

## Files Already Created (React Query)

| File                                | Purpose                            |
| ----------------------------------- | ---------------------------------- |
| `/hooks/queries/useGameDetails.ts`  | useGameDetails hook                |
| `/hooks/queries/useParticipants.ts` | Join/leave/accept/reject mutations |
| `/lib/queries/api/participants.ts`  | Participant API functions          |

## Supabase Functions to Create

| Function            | Purpose                          |
| ------------------- | -------------------------------- |
| `increment_players` | Increment player count on accept |
| `decrement_players` | Decrement on leave/reject        |

---

## Acceptance Criteria

- [ ] Game detail screen shows all game info
- [ ] Creator profile displayed with avatar
- [ ] Accepted players shown as avatars
- [ ] "Open in Maps" opens native maps app
- [ ] Request to Join creates pending request
- [ ] Button state changes after requesting
- [ ] Creator sees "Manage Requests" button
- [ ] Requests screen shows pending/accepted/declined
- [ ] Accept updates status and player count
- [ ] Decline updates status
- [ ] Game status changes to "full" when max reached
- [ ] Cannot join full or cancelled games
