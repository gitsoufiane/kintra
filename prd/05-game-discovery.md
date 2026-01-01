# PRD 05: Game Discovery

## Overview

Browse and discover nearby games with filtering by activity type and distance. Location-based discovery with real-time distance calculation.

---

## Prerequisites

- PRD 01 completed (database, types, location utils)
- PRD 04 completed (games created to discover)

---

## User Stories

1. **As a user**, I want to see games near me to find activities to join
2. **As a user**, I want to filter by activity type
3. **As a user**, I want to filter by distance
4. **As a user**, I want to see game details at a glance
5. **As a user**, I want to tap a game to see full details
6. **As a user**, I want to pull to refresh the list

---

## Screens

### Discover Screen (Home Tab)

**File:** `/app/(tabs)/index.tsx`

**Layout:**

```
┌─────────────────────────────┐
│  Discover                    │
├─────────────────────────────┤
│  [Hangouts] [People]         │ ← Segmented control
├─────────────────────────────┤
│  [All] [🎳] [🎾] [🏓] [🎱]..│ ← Activity filter
├─────────────────────────────┤
│  Distance: 5 km              │
│  ▓▓▓▓▓░░░░░░░░░░  0   10+ km│ ← Distance slider
├─────────────────────────────┤
│  ┌─────────────────────────┐│
│  │ 🎳 Sunday Bowling       ││
│  │ 📅 Today • 14:00        ││
│  │ 📍 Lucky Strike • 2.3km ││
│  │ 👥 3/4 players          ││
│  │ ⭐ Intermediate         ││
│  └─────────────────────────┘│
│  ┌─────────────────────────┐│
│  │ 🎾 Tennis Match         ││
│  │ 📅 Tomorrow • 10:00     ││
│  │ 📍 City Courts • 4.1km  ││
│  │ 👥 2/4 players          ││
│  │ ⭐ Beginner             ││
│  └─────────────────────────┘│
├─────────────────────────────┤
│  Empty State:               │
│  "No games found nearby.    │
│   Create your own!"         │
│  [Create Hangout]           │
└─────────────────────────────┘
```

**Features:**

- Segmented control: Hangouts (active) | People (coming soon)
- Activity filter chips (horizontal scroll)
- Distance slider (0-10+ km)
- Game cards list (FlatList)
- Pull to refresh
- Loading skeletons
- Empty state with CTA
- Location permission handling

---

## Components

| Component            | File                                        | Purpose             |
| -------------------- | ------------------------------------------- | ------------------- |
| GameCard             | `/components/game/GameCard.tsx`             | Game list card      |
| GameCardSkeleton     | `/components/game/GameCardSkeleton.tsx`     | Loading skeleton    |
| GameCardSkeletonList | `/components/game/GameCardSkeletonList.tsx` | Multiple skeletons  |
| ActivityFilter       | `/components/game/ActivityFilter.tsx`       | Activity type chips |
| DistanceFilter       | `/components/game/DistanceFilter.tsx`       | Distance slider     |
| EmptyGamesState      | `/components/game/EmptyGamesState.tsx`      | No games found      |

### GameCard

**Props:**

```typescript
interface GameCardProps {
  game: Game & { distance: number };
  onPress: () => void;
}
```

**Display:**

- Activity emoji + title
- Date and time (formatted: Today/Tomorrow or date)
- Location name + distance (e.g., "2.3 km")
- Player count (current/max)
- Skill level badge
- Tappable → navigates to details

### DistanceFilter

**Props:**

```typescript
interface DistanceFilterProps {
  value: number;
  onChange: (distance: number) => void;
}
```

- Slider from 0 to 10+ km
- Shows current value above slider
- "10+" indicates no upper limit

---

## Data Layer

### Hooks

**File:** `/hooks/queries/useGames.ts`

```typescript
interface UseGamesOptions {
  userLat: number;
  userLng: number;
  activityType?: ActivityType | null;
  maxDistance: number;
  enabled?: boolean;
}

function useGames(options: UseGamesOptions) {
  return useQuery({
    queryKey: queryKeys.games.list({
      activityType: options.activityType,
      maxDistance: options.maxDistance,
      userLat: options.userLat,
      userLng: options.userLng,
    }),
    queryFn: () =>
      fetchGames({
        userLat: options.userLat,
        userLng: options.userLng,
        activityType: options.activityType ?? undefined,
        maxDistance: options.maxDistance,
      }),
    enabled: options.enabled !== false && options.userLat !== 0,
    staleTime: 60 * 1000, // 60 seconds
  });
}
```

### API Function

**File:** `/lib/queries/api/games.ts`

```typescript
interface FetchGamesParams {
  userLat: number;
  userLng: number;
  activityType?: ActivityType;
  maxDistance: number;
}

async function fetchGames(
  params: FetchGamesParams,
): Promise<GameWithDistance[]> {
  // 1. Fetch open games with future dates, exclude user's own
  // 2. Filter by activity type if provided
  // 3. Calculate distance using Haversine formula
  // 4. Filter by maxDistance
  // 5. Sort by distance (closest first)
  // 6. Return with distance property
}
```

### Distance Calculation

**File:** `/lib/location.ts`

```typescript
function getDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  // Haversine formula
}

function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}
```

---

## Location Permission Flow

```mermaid
flowchart TD
    A[Screen Mount] --> B{Permission Status?}
    B -->|Granted| C[Get Current Location]
    B -->|Not Determined| D[Request Permission]
    B -->|Denied| E[Show Permission Denied State]

    D --> F{User Response?}
    F -->|Allow| C
    F -->|Deny| E

    C --> G[Fetch Games with Location]
    G --> H[Display Game List]

    E --> I[Show Settings Link]
    I --> J[User Opens Settings]
```

**Permission Denied State:**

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

## Date Formatting

**File:** `/lib/date.ts`

```typescript
function formatGameDate(dateString: string): string {
  const date = new Date(dateString);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (isSameDay(date, today)) return `Today • ${formatTime(date)}`;
  if (isSameDay(date, tomorrow)) return `Tomorrow • ${formatTime(date)}`;
  return `${formatDate(date)} • ${formatTime(date)}`;
}
```

---

## Files Summary

### Create

| File                                    | Purpose                   |
| --------------------------------------- | ------------------------- |
| `/app/(tabs)/index.tsx`                 | Discover screen           |
| `/components/game/GameCard.tsx`         | Game card component       |
| `/components/game/GameCardSkeleton.tsx` | Loading skeleton          |
| `/components/game/ActivityFilter.tsx`   | Activity filter chips     |
| `/components/game/DistanceFilter.tsx`   | Distance slider           |
| `/components/game/EmptyGamesState.tsx`  | Empty state               |
| `/lib/date.ts`                          | Date formatting utilities |

### Modify

| File                         | Changes                      |
| ---------------------------- | ---------------------------- |
| `/hooks/queries/useGames.ts` | Add useGames hook            |
| `/lib/queries/api/games.ts`  | Add fetchGames with distance |

---

## Acceptance Criteria

- [x] Discover screen shows list of nearby games
- [x] Segmented control: Hangouts active, People shows "Coming Soon"
- [x] Activity filter chips work (single select + All)
- [x] Distance slider filters games (0-10+ km)
- [x] Games sorted by distance (closest first)
- [x] Distance shown on each card
- [x] Date formatted (Today/Tomorrow or date)
- [x] Pull to refresh reloads games
- [x] Loading skeletons during fetch
- [x] Empty state with create CTA
- [x] Location permission handled gracefully
- [x] Tapping game navigates to detail
- [x] No TypeScript errors
