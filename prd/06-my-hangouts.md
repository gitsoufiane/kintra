# PRD 06: My Hangouts

## Overview

Manage user's hangouts: view created games, track sent join requests, handle received requests with accept/reject functionality.

---

## Prerequisites

- PRD 01 completed (database, types)
- PRD 04 completed (game creation)
- PRD 05 completed (game discovery for sent requests)

---

## User Stories

1. **As a user**, I want to see hangouts I've created to manage them
2. **As a user**, I want to see join requests I've sent to track their status
3. **As a user**, I want to see join requests I've received to accept/reject them
4. **As a user**, I want to cancel my hangouts if needed
5. **As a user**, I want to mark hangouts as complete when done

---

## Screens

### My Hangouts Screen

**File:** `/app/(tabs)/my-hangouts.tsx`

**Layout:**

```
┌─────────────────────────────┐
│  My Hangouts                 │
├─────────────────────────────┤
│  [My Activities][Sent][Received (2)]│ ← Badge on Received
├─────────────────────────────┤
│                             │
│  MY ACTIVITIES TAB:         │
│  ┌─────────────────────────┐│
│  │ 🎳 Bowling Night        ││
│  │ 📅 Dec 28 • 14:00       ││
│  │ 👥 3/4 players          ││
│  │ Status: Open            ││
│  │ [Cancel] [Complete]     ││
│  └─────────────────────────┘│
│                             │
│  SENT TAB:                  │
│  ┌─────────────────────────┐│
│  │ 🎾 Tennis Match         ││
│  │ Host: John D.           ││
│  │ 📅 Dec 29 • 10:00       ││
│  │ Status: ⏳ Pending      ││
│  │ [Cancel Request]        ││
│  └─────────────────────────┘│
│                             │
│  RECEIVED TAB:              │
│  ┌─────────────────────────┐│
│  │ [Avatar] Sarah wants    ││
│  │          to join        ││
│  │ Bowling Night           ││
│  │ Status: ⏳ Pending      ││
│  │ [Accept] [Reject]       ││
│  └─────────────────────────┘│
│                             │
├─────────────────────────────┤
│                        [+]  │ ← FAB
└─────────────────────────────┘
```

**Features:**

- SegmentedControl with 3 tabs
- Badge on Received tab showing pending count
- Pull to refresh on all tabs
- FAB for creating new hangout
- Empty states for each tab

---

## Components

| Component           | File                                          | Purpose               |
| ------------------- | --------------------------------------------- | --------------------- |
| MyActivityCard      | `/components/hangout/MyActivityCard.tsx`      | Created game card     |
| SentRequestCard     | `/components/hangout/SentRequestCard.tsx`     | Sent request card     |
| ReceivedRequestCard | `/components/hangout/ReceivedRequestCard.tsx` | Received request card |
| TimeRemainingBadge  | `/components/hangout/TimeRemainingBadge.tsx`  | Time until game       |

### MyActivityCard

**Display:**

- Activity emoji + title
- Date and time
- Player count (current/max)
- Status badge (open/full/cancelled/completed)
- Cancel and Complete buttons

### SentRequestCard

**Display:**

- Game activity emoji + title
- Host info (avatar, name)
- Date and time
- Status badge (pending/accepted/rejected)
- Cancel button (only for pending)

### ReceivedRequestCard

**Display:**

- Requester avatar + name
- Game title
- Request date
- Accept/Reject buttons (inline, optimistic updates)

---

## Data Layer

### Hooks

**File:** `/hooks/queries/useMyGames.ts`

| Hook                    | Purpose                    |
| ----------------------- | -------------------------- |
| `useMyCreatedGames()`   | Fetch user's created games |
| `useSentRequests()`     | Fetch sent join requests   |
| `useReceivedRequests()` | Fetch received requests    |

**File:** `/hooks/queries/useGameDetails.ts`

| Hook                      | Purpose                                             |
| ------------------------- | --------------------------------------------------- |
| `useCancelGame(gameId)`   | Cancel game (soft delete), sends push notifications |
| `useCompleteGame(gameId)` | Complete game mutation                              |

**File:** `/hooks/queries/useParticipants.ts`

| Hook                       | Purpose                               |
| -------------------------- | ------------------------------------- |
| `useAcceptRequest(gameId)` | Accept request with optimistic update |
| `useRejectRequest(gameId)` | Reject request with optimistic update |
| `useCancelJoinRequest()`   | Cancel sent request                   |

### Optimistic Updates

**Accept Request Flow:**

```typescript
useMutation({
  mutationFn: ({ participantId, gameId }) =>
    acceptRequest(participantId, gameId),
  onMutate: async ({ participantId }) => {
    // Cancel queries
    await queryClient.cancelQueries({
      queryKey: queryKeys.myGames.receivedRequests(userId),
    });

    // Snapshot previous
    const previous = queryClient.getQueryData(
      queryKeys.myGames.receivedRequests(userId),
    );

    // Optimistic update: set status to 'accepted'
    queryClient.setQueryData(
      queryKeys.myGames.receivedRequests(userId),
      (old) => old?.filter((r) => r.id !== participantId),
    );

    return { previous };
  },
  onError: (err, vars, context) => {
    // Rollback
    queryClient.setQueryData(
      queryKeys.myGames.receivedRequests(userId),
      context?.previous,
    );
  },
  onSettled: () => {
    // Invalidate
    queryClient.invalidateQueries({ queryKey: queryKeys.myGames.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.games.details() });
  },
});
```

---

## Tab Content

### My Activities Tab

```typescript
const { data: myGames, isLoading, refetch } = useMyCreatedGames();

// Sorted by scheduled_at ascending
// Shows games with any status (open, full, cancelled, completed)
```

**Actions:**

- Cancel: Shows confirmation dialog, updates status to 'cancelled', sends push notification to all accepted participants
- Complete: Updates status to 'completed'
- Edit: Navigate to edit form (only for future games that aren't cancelled/completed)
- Tap card: Navigate to game details

### Sent Requests Tab

```typescript
const { data: sentRequests, isLoading, refetch } = useSentRequests();

// Sorted: pending first, then by created_at descending
```

**Actions:**

- Cancel Request: Only for pending status
- Tap card: Navigate to game details

### Received Requests Tab

```typescript
const { data: receivedRequests, isLoading, refetch } = useReceivedRequests();

// Only pending requests shown
// Badge count = receivedRequests?.length
```

**Actions:**

- Accept: Optimistic update, increment players
- Reject: Optimistic update
- Tap card: Navigate to game details

---

## Game Status Lifecycle

**Display Status Logic (`lib/gameStatus.ts`):**

```
┌──────────┐    cancel    ┌───────────┐
│   open   │─────────────▶│ cancelled │
└────┬─────┘              └───────────┘
     │
     │ max_players reached
     ▼
┌──────────┐    complete  ┌───────────┐
│   full   │─────────────▶│ completed │
└────┬─────┘              └───────────┘
     │
     │ scheduled_at passes (auto-display)
     ▼
┌──────────┐
│completed │ (display only, DB may still be open/full)
└──────────┘
```

**Creator Action Availability:**

| Status    | Past? | Edit | Cancel | Complete |
| --------- | ----- | ---- | ------ | -------- |
| open      | No    | ✓    | ✓      | ✓        |
| open      | Yes   | ✗    | ✗      | ✓        |
| full      | No    | ✓    | ✓      | ✓        |
| full      | Yes   | ✗    | ✗      | ✓        |
| cancelled | -     | ✗    | ✗      | ✗        |
| completed | -     | ✗    | ✗      | ✗        |

---

## Files Summary

### Create

| File                                          | Purpose               |
| --------------------------------------------- | --------------------- |
| `/app/(tabs)/my-hangouts.tsx`                 | My Hangouts screen    |
| `/hooks/queries/useMyGames.ts`                | My games hooks        |
| `/components/hangout/MyActivityCard.tsx`      | Created game card     |
| `/components/hangout/SentRequestCard.tsx`     | Sent request card     |
| `/components/hangout/ReceivedRequestCard.tsx` | Received request card |
| `/components/hangout/TimeRemainingBadge.tsx`  | Time countdown        |

---

## Acceptance Criteria

- [x] My Hangouts screen has 3-tab SegmentedControl
- [x] My Activities shows created hangouts with status
- [x] Cancel shows confirmation dialog
- [x] Complete updates game status
- [x] Sent tab shows join requests with status
- [x] Cancel request works for pending
- [x] Received tab shows pending requests
- [x] Badge shows pending count
- [x] Accept/Reject work with optimistic updates
- [x] Pull to refresh on all tabs
- [x] Empty states display correctly
- [x] FAB creates new hangout
- [x] Tap cards navigate to details
- [x] No TypeScript errors
