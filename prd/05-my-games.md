# PRD 05: My Games

## Overview

Allow users to view and manage games they've created and games they've joined or requested to join.

## Prerequisites

- PRD 01 completed (database, types)
- PRD 03 completed (games store with CRUD)
- PRD 04 completed (GameCard component)

---

## User Stories

1. **As a user**, I want to see games I've created so I can manage them
2. **As a user**, I want to see games I've joined so I can track my schedule
3. **As a user**, I want to edit my created games if details change
4. **As a user**, I want to cancel my created games if needed
5. **As a user**, I want to see pending join requests for my games
6. **As a user**, I want to see the status of my join requests

---

## Deliverables

### 1. My Games Screen

**File: `/app/(tabs)/my-games.tsx`**

**Layout:**

```
┌─────────────────────────────┐
│  My Games                    │
├─────────────────────────────┤
│  [Created]  [Joined]         │  ← Segment tabs
├─────────────────────────────┤
│                              │
│  CREATED TAB:                │
│  ┌─────────────────────────┐│
│  │ 🎳 My Bowling Game      ││
│  │ Dec 28 • 14:00          ││
│  │ 👥 3/4 • 2 pending      ││
│  │ [Edit] [Cancel]         ││
│  └─────────────────────────┘│
│                              │
│  JOINED TAB:                 │
│  ┌─────────────────────────┐│
│  │ 🎾 Tennis Match         ││
│  │ Dec 29 • 10:00          ││
│  │ Status: Accepted ✓      ││
│  └─────────────────────────┘│
│  ┌─────────────────────────┐│
│  │ ♟️ Chess Club           ││
│  │ Dec 30 • 16:00          ││
│  │ Status: Pending ⏳      ││
│  │ [Cancel Request]        ││
│  └─────────────────────────┘│
│                              │
│  Empty State:                │
│  "You haven't created any   │
│   games yet."               │
│   [Create Your First Game]  │
└─────────────────────────────┘
```

**Features:**

- Segment control: Created / Joined
- Created tab: List of user's games with edit/cancel actions
- Joined tab: List of games user requested to join with status
- Pull to refresh
- Empty states for each tab

---

### 2. Created Games List (React Query)

**Using `useMyCreatedGames` hook:**

```typescript
// In My Games screen - Created tab
const { data: createdGames, isLoading, refetch } = useMyCreatedGames();

// Each game includes pending_count for badge display
createdGames?.map(game => (
  <MyGameCard
    game={game}
    pendingCount={game.pending_count}
  />
));
```

**Card Display:**

- Game info (activity, title, date)
- Player count (current/max)
- Pending requests count (badge)
- Status indicator
- Edit and Cancel buttons

**Actions:**

- **Edit**: Navigate to `/game/[id]/edit`
- **Cancel**: Confirm dialog, then update status to 'cancelled'

---

### 3. Joined Games List (React Query)

**Using `useJoinedGames` hook:**

```typescript
// In My Games screen - Joined tab
const { data: joinedGames, isLoading, refetch } = useJoinedGames();

// Each entry includes status and full game info
joinedGames?.map(entry => (
  <JoinedGameCard
    game={entry.game}
    status={entry.status}
    participantId={entry.id}
  />
));
```

**Card Display:**

- Game info from related game
- Request status: Pending, Accepted, Rejected
- Creator info
- Cancel button (for pending requests)

**Status Indicators:**

- ⏳ Pending - Yellow/orange
- ✓ Accepted - Green
- ✗ Rejected - Red/gray

---

### 4. Edit Game Screen

**File: `/app/game/[id]/edit.tsx`**

Same form as Create Game (PRD 03) but:

- Pre-populated with existing values
- Title: "Edit Game"
- Submit button: "Save Changes"

---

### 5. Cancel Game (React Query Mutation)

```typescript
// Using useCancelGame hook
const { mutate: cancelGame, isPending } = useCancelGame(gameId);

const handleCancel = () => {
  Alert.alert(
    "Cancel Game",
    "Are you sure? All participants will be notified.",
    [
      { text: "No", style: "cancel" },
      {
        text: "Yes, Cancel",
        style: "destructive",
        onPress: () => cancelGame(),
      },
    ],
  );
};

// Optimistically updates cache, invalidates lists on success
```

---

### 6. Cancel Join Request (React Query Mutation)

```typescript
// Using useLeaveGame hook with optimistic update
const { mutate: leaveGame } = useLeaveGame(gameId, participantId);

const handleCancelRequest = () => {
  leaveGame(undefined, {
    onSuccess: () => {
      // Cache automatically invalidated
    },
  });
};
```

---

### 7. Segment Control Component

**File: `/components/ui/segment-control.tsx`**

```typescript
interface SegmentControlProps {
  segments: string[];
  selectedIndex: number;
  onChange: (index: number) => void;
}
```

---

### 8. Update Navigation

**File: `/app/(tabs)/_layout.tsx`**

- Add My Games tab with Calendar icon
- Position as third tab

---

## Files to Create

| File                                  | Purpose                |
| ------------------------------------- | ---------------------- |
| `/app/(tabs)/my-games.tsx`            | My games screen        |
| `/app/game/[id]/edit.tsx`             | Edit game form         |
| `/components/ui/segment-control.tsx`  | Segment tabs           |
| `/components/game/MyGameCard.tsx`     | Card for created games |
| `/components/game/JoinedGameCard.tsx` | Card for joined games  |

## Files Already Created (React Query)

| File                               | Purpose                                 |
| ---------------------------------- | --------------------------------------- |
| `/hooks/queries/useMyGames.ts`     | useMyCreatedGames, useJoinedGames hooks |
| `/hooks/queries/useGameDetails.ts` | useCancelGame mutation                  |

## Files to Modify

| File                         | Changes          |
| ---------------------------- | ---------------- |
| `/app/(tabs)/_layout.tsx`    | Add My Games tab |
| `/app/game/[id]/_layout.tsx` | Add edit route   |

---

## Acceptance Criteria

- [ ] My Games tab appears in navigation
- [ ] Created/Joined segment control works
- [ ] Created tab shows user's games
- [ ] Joined tab shows games user requested to join
- [ ] Pending request count shows on created games
- [ ] Edit navigates to pre-filled form
- [ ] Edit saves changes correctly
- [ ] Cancel game shows confirmation, updates status
- [ ] Cancel join request removes participation
- [ ] Pull to refresh works on both tabs
- [ ] Empty states display correctly
