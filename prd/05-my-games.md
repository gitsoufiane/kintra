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
4. **As a user**, I want to delete/cancel my created games if needed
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
│  │ 🏀 My Basketball Game   ││
│  │ Dec 28 • 14:00          ││
│  │ 👥 5/10 • 2 pending     ││  ← Shows pending requests
│  │ [Edit] [Cancel]         ││
│  └─────────────────────────┘│
│                              │
│  JOINED TAB:                 │
│  ┌─────────────────────────┐│
│  │ ⚽ Sunday Football      ││
│  │ Dec 29 • 10:00          ││
│  │ Status: Accepted ✓      ││
│  └─────────────────────────┘│
│  ┌─────────────────────────┐│
│  │ 🎾 Tennis Match         ││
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

### 2. Created Games List

**Data Source:**
```typescript
// In gamesStore
fetchMyGames: async () => {
  const userId = authStore.getState().user?.id;

  const { data, error } = await supabase
    .from('games')
    .select('*, participants:game_participants(count)')
    .eq('creator_id', userId)
    .order('scheduled_at', { ascending: true });

  // ...
};
```

**Card Display:**
- Game info (sport, title, date)
- Player count (current/max)
- Pending requests count (badge)
- Status indicator
- Edit and Cancel buttons

**Actions:**
- **Edit**: Navigate to `/game/[id]/edit`
- **Cancel**: Confirm dialog, then update status to 'cancelled'

---

### 3. Joined Games List

**Data Source:**
```typescript
// In gamesStore
fetchJoinedGames: async () => {
  const userId = authStore.getState().user?.id;

  const { data, error } = await supabase
    .from('game_participants')
    .select('*, game:games(*, creator:profiles(*))')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  // ...
};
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
- Shows delete option at bottom

**Implementation:**
```typescript
// Load game on mount
const { id } = useLocalSearchParams();
const game = await gamesStore.getGame(id);

// Pre-populate form
form.reset({
  sport_type: game.sport_type,
  title: game.title,
  // ... etc
});

// On submit
const handleSubmit = async (data) => {
  await gamesStore.updateGame(id, data);
  router.back();
};
```

---

### 5. Cancel/Delete Game

**Cancel Game (soft delete):**
```typescript
const handleCancel = async (gameId: string) => {
  Alert.alert(
    'Cancel Game',
    'Are you sure? All participants will be notified.',
    [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes, Cancel',
        style: 'destructive',
        onPress: () => gamesStore.updateGame(gameId, { status: 'cancelled' })
      },
    ]
  );
};
```

**Delete Game (hard delete):**
```typescript
const handleDelete = async (gameId: string) => {
  Alert.alert(
    'Delete Game',
    'This cannot be undone. Delete this game?',
    [
      { text: 'No', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => gamesStore.deleteGame(gameId)
      },
    ]
  );
};
```

---

### 6. Cancel Join Request

For pending requests, user can cancel:
```typescript
const handleCancelRequest = async (participantId: string) => {
  await supabase
    .from('game_participants')
    .delete()
    .eq('id', participantId);

  // Refresh list
  fetchJoinedGames();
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

**Styling:**
- Horizontal row of segments
- Active segment: filled background
- Inactive: transparent with border
- Animated indicator

---

### 8. Update Navigation

**File: `/app/(tabs)/_layout.tsx`**
- Add My Games tab with Calendar/List icon
- Position as third tab

**File: `/app/game/[id]/_layout.tsx`**
- Add edit screen to game stack

---

## Files to Create

| File | Purpose |
|------|---------|
| `/app/(tabs)/my-games.tsx` | My games screen |
| `/app/game/[id]/edit.tsx` | Edit game form |
| `/components/ui/segment-control.tsx` | Segment tabs |
| `/components/game/MyGameCard.tsx` | Card for created games |
| `/components/game/JoinedGameCard.tsx` | Card for joined games |

## Files to Modify

| File | Changes |
|------|---------|
| `/stores/gamesStore.ts` | Add fetchMyGames, fetchJoinedGames |
| `/app/(tabs)/_layout.tsx` | Add My Games tab |
| `/app/game/[id]/_layout.tsx` | Add edit route |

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
- [ ] Delete game shows confirmation, removes game
- [ ] Cancel join request removes participation
- [ ] Pull to refresh works on both tabs
- [ ] Empty states display correctly
