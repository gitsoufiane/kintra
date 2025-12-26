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
│  🏀 Basketball Pickup        │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│                              │
│  📅 Saturday, Dec 28         │
│     14:00 - 15:00 (60 min)   │
│                              │
│  📍 Central Park Court       │
│     123 Park Ave, City       │
│     [Open in Maps]           │
│                              │
│  💪 Skill Level: All Levels  │
│  💰 Free                     │
│                              │
│  📝 Description              │
│  Friendly pickup game,       │
│  everyone welcome!           │
│                              │
├─────────────────────────────┤
│  👤 Organized by             │
│  ┌─────────────────────────┐│
│  │ [Avatar] John Doe       ││
│  │ ⚽🏀🎾 (sports badges)   ││
│  └─────────────────────────┘│
├─────────────────────────────┤
│  👥 Players (5/10)           │
│  [Avatar][Avatar][Avatar]... │
│  +2 more                     │
├─────────────────────────────┤
│                              │
│  [   Request to Join   ]     │  ← Primary CTA
│                              │
└─────────────────────────────┘
```

**Sections:**
1. Header with sport icon and title
2. Date/time with duration
3. Location with maps link
4. Skill level and price
5. Description
6. Creator profile card
7. Accepted players avatars
8. Action button (context-dependent)

---

### 2. Action Button States

The bottom CTA changes based on user's relationship to the game:

| State | Button | Action |
|-------|--------|--------|
| Not joined | "Request to Join" | Creates pending request |
| Pending request | "Request Pending" (disabled) | - |
| Accepted | "You're In!" (disabled) | - |
| Rejected | "Request Declined" (disabled) | - |
| Game full | "Game Full" (disabled) | - |
| Creator | "Manage Requests" | Shows request management |
| Game cancelled | "Game Cancelled" (disabled) | - |
| Past game | "Game Ended" (disabled) | - |

---

### 3. Request to Join Flow

**User Action:**
```typescript
const handleJoinRequest = async () => {
  const userId = authStore.getState().user?.id;

  const { error } = await supabase
    .from('game_participants')
    .insert({
      game_id: game.id,
      user_id: userId,
      status: 'pending'
    });

  if (!error) {
    // Refresh game data
    setParticipantStatus('pending');
    // Show success toast
  }
};
```

**After requesting:**
- Button changes to "Request Pending"
- User sees in "Joined" tab of My Games

---

### 4. Manage Requests (Creator View)

**File: `/app/game/[id]/requests.tsx`**

**Layout:**
```
┌─────────────────────────────┐
│  ←  Join Requests            │
├─────────────────────────────┤
│  Pending (3)                 │
│  ┌─────────────────────────┐│
│  │ [Avatar] Jane Smith     ││
│  │ ⚽🏀 • Requested 2h ago  ││
│  │ [Accept]  [Decline]     ││
│  └─────────────────────────┘│
│  ┌─────────────────────────┐│
│  │ [Avatar] Mike Johnson   ││
│  │ 🏀 • Requested 1d ago   ││
│  │ [Accept]  [Decline]     ││
│  └─────────────────────────┘│
├─────────────────────────────┤
│  Accepted (5)                │
│  [Avatar] [Avatar] [Avatar] │
│  [Avatar] [Avatar]           │
├─────────────────────────────┤
│  Declined (1)                │
│  [Avatar] Tom Wilson         │
└─────────────────────────────┘
```

**Actions:**

**Accept Request:**
```typescript
const handleAccept = async (participantId: string) => {
  await supabase
    .from('game_participants')
    .update({ status: 'accepted' })
    .eq('id', participantId);

  // Increment current_players in games table
  await supabase.rpc('increment_players', { game_id: gameId });

  // Refresh
};
```

**Decline Request:**
```typescript
const handleDecline = async (participantId: string) => {
  await supabase
    .from('game_participants')
    .update({ status: 'rejected' })
    .eq('id', participantId);

  // Refresh
};
```

**Database Function for Player Count:**
```sql
CREATE OR REPLACE FUNCTION increment_players(game_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE games
  SET current_players = current_players + 1,
      status = CASE
        WHEN current_players + 1 >= max_players THEN 'full'
        ELSE status
      END
  WHERE id = game_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION decrement_players(game_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE games
  SET current_players = GREATEST(current_players - 1, 1),
      status = CASE
        WHEN status = 'full' THEN 'open'
        ELSE status
      END
  WHERE id = game_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

### 5. Open in Maps

```typescript
import { Linking, Platform } from 'react-native';

const openInMaps = (lat: number, lng: number, label: string) => {
  const scheme = Platform.select({
    ios: 'maps:',
    android: 'geo:',
  });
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
  onPress?: () => void;
}
```
- Avatar + name
- Sports badges
- Tappable (future: view profile)

**File: `/components/game/PlayerAvatars.tsx`**
```typescript
interface PlayerAvatarsProps {
  players: Profile[];
  max?: number; // How many to show before "+X more"
}
```
- Row of avatar circles
- Overflow indicator

**File: `/components/game/RequestCard.tsx`**
```typescript
interface RequestCardProps {
  participant: GameParticipant & { user: Profile };
  onAccept: () => void;
  onDecline: () => void;
}
```
- User info with avatar
- Time since request
- Accept/Decline buttons

---

### 7. Data Fetching

**Get Game with Participants:**
```typescript
const fetchGameDetails = async (gameId: string) => {
  const { data: game } = await supabase
    .from('games')
    .select(`
      *,
      creator:profiles!creator_id(*),
      participants:game_participants(
        *,
        user:profiles(*)
      )
    `)
    .eq('id', gameId)
    .single();

  return game;
};
```

**Check User's Participant Status:**
```typescript
const checkParticipantStatus = async (gameId: string, userId: string) => {
  const { data } = await supabase
    .from('game_participants')
    .select('status')
    .eq('game_id', gameId)
    .eq('user_id', userId)
    .single();

  return data?.status || null; // null = not requested
};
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

| File | Purpose |
|------|---------|
| `/app/game/[id]/index.tsx` | Game detail screen |
| `/app/game/[id]/requests.tsx` | Manage requests screen |
| `/app/game/[id]/_layout.tsx` | Game stack layout |
| `/components/game/CreatorCard.tsx` | Creator profile card |
| `/components/game/PlayerAvatars.tsx` | Player avatar row |
| `/components/game/RequestCard.tsx` | Join request card |
| `/components/game/GameActions.tsx` | Context-aware action button |

## Supabase Functions to Create

| Function | Purpose |
|----------|---------|
| `increment_players` | Increment player count on accept |
| `decrement_players` | Decrement on leave/reject |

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
- [ ] Navigation between screens works smoothly
