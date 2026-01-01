# PRD 07: Game Details & Participation

## Overview

Display full game details and enable the join/leave flow. Users can request to join games, and creators can accept/reject requests from their game detail screens.

---

## Prerequisites

- PRD 01 completed (database, types)
- PRD 04 completed (game creation)
- PRD 05 completed (game discovery)

---

## User Stories

1. **As a user**, I want to see full game details before deciding to join
2. **As a user**, I want to see who created the game and their skill level
3. **As a user**, I want to request to join a game
4. **As a user**, I want to leave a game I've joined
5. **As a creator**, I want to edit my game details
6. **As a user**, I want to see other participants

---

## Screens

### Game Details Screen

**File:** `/app/hangout/[id]/index.tsx`

**Layout:**

```
┌─────────────────────────────┐
│  ← Hangout Details          │
├─────────────────────────────┤
│  🎳 Sunday Bowling    [Open]│
│                             │
│  Casual bowling session,    │
│  everyone welcome!          │
├─────────────────────────────┤
│  Game Info                  │
│  ┌─────────────────────────┐│
│  │ 📅 Dec 28 • 14:00       ││
│  │ 📍 Lucky Strike Lanes   ││
│  │ 👥 3/4 players          ││
│  │ ⭐ Intermediate         ││
│  └─────────────────────────┘│
├─────────────────────────────┤
│  Hosted by                  │
│  ┌─────────────────────────┐│
│  │ [Avatar] John Doe       ││
│  │ "Love bowling..."       ││
│  │ Bowling: Intermediate   ││
│  └─────────────────────────┘│
├─────────────────────────────┤
│  Participants               │
│  [Avatar] Jane - Accepted   │
│  [Avatar] Tom - Pending     │
├─────────────────────────────┤
│                             │
│  [    Join Hangout       ]  │
│                             │
└─────────────────────────────┘
```

**Sections:**

1. **Header**: Activity emoji, title, status badge
2. **Description**: Game description (if set)
3. **Info Card**: Date, location, players, skill level
4. **Host Section**: Creator avatar, name, bio, skill level for activity
5. **Participants**: All pending/accepted participants with status
6. **Action Button**: Context-aware based on user role

---

## Action Button States

| User Role | Condition      | Button            | Style       | Action             |
| --------- | -------------- | ----------------- | ----------- | ------------------ |
| Host      | Future game    | "Edit Hangout"    | Primary     | Navigate to edit   |
| Guest     | Not requested  | "Join Hangout"    | Primary     | Send join request  |
| Pending   | Request sent   | "Request Pending" | Disabled    | None               |
| Accepted  | In game        | "Leave Hangout"   | Destructive | Leave with confirm |
| Rejected  | Was rejected   | "Not Available"   | Disabled    | None               |
| Any       | Game full      | "Game Full"       | Disabled    | None               |
| Any       | Game cancelled | "Game Cancelled"  | Disabled    | None               |

---

## Data Layer

### Hooks

**File:** `/hooks/queries/useGameDetails.ts`

| Hook                      | Purpose                                  |
| ------------------------- | ---------------------------------------- |
| `useGameDetails(gameId)`  | Fetch game with creator and participants |
| `useUpdateGame(gameId)`   | Update game mutation                     |
| `useCancelGame(gameId)`   | Cancel game mutation                     |
| `useCompleteGame(gameId)` | Complete game mutation                   |

**File:** `/hooks/queries/useParticipants.ts`

| Hook                                  | Purpose                             |
| ------------------------------------- | ----------------------------------- |
| `useParticipantStatus(gameId)`        | Get current user's status           |
| `useMyParticipation(gameId)`          | Get user's participant record       |
| `useGameParticipants(gameId)`         | Get all participants                |
| `useJoinGame(gameId)`                 | Join request with optimistic update |
| `useLeaveGame(gameId, participantId)` | Leave game                          |
| `useAcceptRequest(gameId)`            | Accept request                      |
| `useRejectRequest(gameId)`            | Reject request                      |

### API Functions

**File:** `/lib/queries/api/participants.ts`

```typescript
async function getParticipantStatus(
  gameId: string,
  userId: string,
): Promise<ParticipantStatus | null>;
async function fetchGameParticipants(
  gameId: string,
): Promise<GameParticipantWithProfile[]>;
async function getMyParticipation(
  gameId: string,
): Promise<GameParticipant | null>;
async function joinGame(input: JoinGameInput): Promise<GameParticipant>;
async function leaveGame(participantId: string): Promise<void>;
async function acceptRequest(
  participantId: string,
  gameId: string,
): Promise<void>;
async function rejectRequest(participantId: string): Promise<void>;
```

---

## Join Game Flow

```mermaid
sequenceDiagram
    actor User
    participant Screen as Game Details
    participant Hook as useJoinGame
    participant Cache as Query Cache
    participant API as Supabase

    User->>Screen: Tap "Join Hangout"
    Screen->>Hook: mutate()

    Note over Hook,Cache: Optimistic Update
    Hook->>Cache: Set status = "pending"
    Hook->>Screen: Button → "Request Pending"

    Hook->>API: INSERT game_participants
    API-->>Hook: Success

    Hook->>Cache: Invalidate queries
    Screen->>User: Updated UI
```

**With Rollback:**

```typescript
useMutation({
  mutationFn: () => joinGame({ gameId }),
  onMutate: async () => {
    await queryClient.cancelQueries({
      queryKey: queryKeys.participants.status(gameId, userId),
    });
    const previous = queryClient.getQueryData(
      queryKeys.participants.status(gameId, userId),
    );
    queryClient.setQueryData(
      queryKeys.participants.status(gameId, userId),
      "pending",
    );
    return { previous };
  },
  onError: (err, vars, context) => {
    queryClient.setQueryData(
      queryKeys.participants.status(gameId, userId),
      context?.previous,
    );
  },
  onSettled: () => {
    queryClient.invalidateQueries({
      queryKey: queryKeys.participants.status(gameId, userId),
    });
    queryClient.invalidateQueries({ queryKey: queryKeys.games.detail(gameId) });
  },
});
```

---

## Leave Game Flow

```mermaid
sequenceDiagram
    actor User
    participant Screen as Game Details
    participant Dialog as Confirm Dialog
    participant Hook as useLeaveGame
    participant API as Supabase

    User->>Screen: Tap "Leave Hangout"
    Screen->>Dialog: Show confirmation
    User->>Dialog: Confirm

    Dialog->>Hook: mutate()
    Hook->>API: DELETE participation
    alt Was Accepted
        Hook->>API: RPC decrement_players()
    end
    API-->>Hook: Success

    Hook->>Screen: Navigate back
```

---

## Files Summary

### Create

| File                                | Purpose             |
| ----------------------------------- | ------------------- |
| `/app/hangout/[id]/index.tsx`       | Game detail screen  |
| `/app/hangout/[id]/_layout.tsx`     | Detail stack layout |
| `/app/hangout/[id]/edit.tsx`        | Edit game form      |
| `/hooks/queries/useGameDetails.ts`  | Game details hooks  |
| `/hooks/queries/useParticipants.ts` | Participation hooks |
| `/lib/queries/api/participants.ts`  | Participation API   |

---

## Acceptance Criteria

- [x] Game detail screen shows all game info
- [x] Activity emoji and status badge displayed
- [x] Description shown if set
- [x] Game info card: date, location, players, skill level
- [x] Host section: avatar, name, bio, skill level
- [x] Participants list with status badges
- [x] Action button changes based on user role
- [x] Join creates pending request (optimistic)
- [x] Leave shows confirmation and removes participation
- [x] Edit navigates to edit form (hosts only)
- [x] Cannot join full/cancelled games
- [x] Accept/Reject from host perspective work
- [x] Player count updates atomically
- [x] No TypeScript errors
