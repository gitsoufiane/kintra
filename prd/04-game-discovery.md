# PRD 04: Game Discovery

## Overview

Enable users to browse and discover games in their area, filtered by activity type and distance.

## Prerequisites

- PRD 01 completed (database, types, location utils)
- PRD 03 completed (games store)

---

## User Stories

1. **As a user**, I want to see games near me so I can find activities to join
2. **As a user**, I want to filter by activity type to find specific activities
3. **As a user**, I want to filter by distance to find convenient games
4. **As a user**, I want to see game details at a glance (activity, time, location, spots)
5. **As a user**, I want to tap a game to see full details
6. **As a user**, I want to pull to refresh the list

---

## Deliverables

### 1. Home/Discover Screen

**File: `/app/(tabs)/index.tsx`**

**Layout:**

```
┌─────────────────────────────┐
│  Discover                    │
├─────────────────────────────┤
│  [All] [🎳] [🎾] [🏓] [🎱] [♟️] [🥾]│  ← Activity filters
├─────────────────────────────┤
│  📍 Within [10 km ▼]         │  ← Distance filter
├─────────────────────────────┤
│  ┌─────────────────────────┐│
│  │ 🎳 Sunday Bowling       ││
│  │ 📅 Dec 28 • 14:00       ││
│  │ 📍 Lucky Strike • 2.3km ││
│  │ 👥 3/4 spots            ││
│  └─────────────────────────┘│
│  ┌─────────────────────────┐│
│  │ 🎾 Tennis Match         ││
│  │ 📅 Dec 29 • 10:00       ││
│  │ 📍 City Courts • 4.1km  ││
│  │ 👥 2/4 spots            ││
│  └─────────────────────────┘│
│  ...                        │
├─────────────────────────────┤
│  Empty State (if no games): │
│  "No games found nearby.    │
│   Try a different filter    │
│   or create your own!"      │
│   [Create Game]             │
└─────────────────────────────┘
```

**Features:**

- Activity filter chips (horizontal scroll, single select + "All")
- Distance dropdown selector
- FlatList of GameCards
- Pull to refresh
- Empty state with CTA
- Loading skeleton while fetching

---

### 2. Game Card Component

**File: `/components/game/GameCard.tsx`**

```typescript
interface GameCardProps {
  game: Game & { distance?: number };
  onPress: () => void;
}
```

**Display:**

- Activity emoji + Game title
- Date and time (formatted)
- Venue name + distance
- Spots (current/max)
- Status badge (Full, Cancelled)

**Styling:**

- Card component with shadow
- Tappable (onPress navigates to detail)
- Disabled appearance if Full/Cancelled

---

### 3. Filter Components

**File: `/components/game/ActivityFilter.tsx`**

```typescript
interface ActivityFilterProps {
  selected: ActivityType | null; // null = All
  onChange: (activity: ActivityType | null) => void;
}
```

**Features:**

- Horizontal ScrollView
- "All" chip + individual activity chips
- Active state styling

**File: `/components/game/DistanceFilter.tsx`**

```typescript
interface DistanceFilterProps {
  value: number;
  onChange: (distance: number) => void;
}
```

**Options:** 5 km, 10 km, 25 km, 50 km

---

### 4. Data Fetching Logic (React Query)

**Using `useGames` hook:**

```typescript
// In Discover screen
const [activityType, setActivityType] = useState<ActivityType | null>(null);
const [maxDistance, setMaxDistance] = useState(10);
const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);

const {
  data: games,
  isLoading,
  isError,
  error,
  refetch,
  isRefetching
} = useGames({
  userLat: location?.lat || 0,
  userLng: location?.lng || 0,
  activityType,
  maxDistance,
  enabled: !!location,
});

// Pull to refresh
<FlatList
  refreshControl={
    <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
  }
/>
```

**Features:**

- Automatic caching with 60s stale time
- Query key includes filters for automatic refetch on filter change
- `isLoading` for initial load, `isRefetching` for refresh
- Distance calculation done in API layer

---

### 5. Location Permission Flow

**On screen mount:**

1. Check location permission status
2. If not determined, request permission
3. If granted, get current position
4. Fetch games with user coordinates
5. If denied, show message with settings link

**Location denied state:**

```
┌─────────────────────────────┐
│  📍 Location Required        │
│                              │
│  Enable location to see     │
│  games near you.            │
│                              │
│  [Open Settings]             │
└─────────────────────────────┘
```

---

### 6. Date/Time Formatting

**Utility: `/lib/date.ts`**

```typescript
export function formatGameDate(dateString: string): string {
  const date = new Date(dateString);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (isSameDay(date, today)) {
    return `Today • ${formatTime(date)}`;
  }
  if (isSameDay(date, tomorrow)) {
    return `Tomorrow • ${formatTime(date)}`;
  }
  return `${formatDate(date)} • ${formatTime(date)}`;
}
```

---

### 7. Navigation to Detail

On GameCard press:

```typescript
router.push(`/game/${game.id}`);
```

---

## Files to Create

| File                                  | Purpose                         |
| ------------------------------------- | ------------------------------- |
| `/app/(tabs)/index.tsx`               | Rewrite home as discover screen |
| `/components/game/GameCard.tsx`       | Game list card component        |
| `/components/game/ActivityFilter.tsx` | Activity filter chips           |
| `/components/game/DistanceFilter.tsx` | Distance dropdown               |
| `/lib/date.ts`                        | Date formatting utilities       |

## Files Already Created (React Query)

| File                         | Purpose                       |
| ---------------------------- | ----------------------------- |
| `/hooks/queries/useGames.ts` | useGames hook with filters    |
| `/lib/queries/api/games.ts`  | fetchGames with distance calc |

---

## Acceptance Criteria

- [x] Discover screen shows list of nearby games
- [x] Activity filter chips work (single select + All)
- [x] Distance filter works (5/10/25/50 km)
- [x] Games sorted by date (soonest first)
- [x] Distance shown on each card
- [x] Pull to refresh reloads games
- [x] Empty state shows when no games match
- [x] Loading skeleton during fetch
- [x] Tapping game navigates to detail
- [x] Location permission handled gracefully

---

## Implementation Status

### ✅ All Components Implemented

| Component        | File                                    | Status   |
| ---------------- | --------------------------------------- | -------- |
| `useGames` hook  | `/hooks/queries/useGames.ts`            | Complete |
| `fetchGames` API | `/lib/queries/api/games.ts`             | Complete |
| Date utilities   | `/lib/date.ts`                          | Complete |
| Query keys       | `/lib/queries/queryKeys.ts`             | Complete |
| Discover Screen  | `/app/(tabs)/index.tsx`                 | Complete |
| GameCard         | `/components/game/GameCard.tsx`         | Complete |
| GameCardSkeleton | `/components/game/GameCardSkeleton.tsx` | Complete |
| ActivityFilter   | `/components/game/ActivityFilter.tsx`   | Complete |
| DistanceFilter   | `/components/game/DistanceFilter.tsx`   | Complete |
| EmptyGamesState  | `/components/game/EmptyGamesState.tsx`  | Complete |

### 🔗 Notes

- GameCard navigates to `/hangout/${gameId}` on press (PRD 06 route exists)
- Location is stored in component state; consider caching in Zustand for optimization
