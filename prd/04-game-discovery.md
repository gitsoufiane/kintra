# PRD 04: Game Discovery

## Overview
Enable users to browse and discover games in their area, filtered by sport type and distance.

## Prerequisites
- PRD 01 completed (database, types, location utils)
- PRD 03 completed (games store)

---

## User Stories

1. **As a user**, I want to see games near me so I can find activities to join
2. **As a user**, I want to filter by sport type to find specific activities
3. **As a user**, I want to filter by distance to find convenient games
4. **As a user**, I want to see game details at a glance (sport, time, location, spots)
5. **As a user**, I want to tap a game to see full details
6. **As a user**, I want to pull to refresh the list

---

## Deliverables

### 1. Home/Discover Screen

**File: `/app/(tabs)/index.tsx`**

**Layout:**
```
┌─────────────────────────────┐
│  Discover Games              │
├─────────────────────────────┤
│  [All] [⚽] [🏀] [🏐] [🎾] [🏸]│  ← Sport filters (scroll)
├─────────────────────────────┤
│  📍 Within [10 km ▼]         │  ← Distance filter
├─────────────────────────────┤
│  ┌─────────────────────────┐│
│  │ 🏀 Basketball Pickup    ││
│  │ 📅 Dec 28 • 14:00       ││
│  │ 📍 Central Park • 2.3km ││
│  │ 👥 5/10 spots • All lvl ││
│  └─────────────────────────┘│
│  ┌─────────────────────────┐│
│  │ ⚽ Sunday Football      ││
│  │ 📅 Dec 29 • 10:00       ││
│  │ 📍 City Field • 4.1km   ││
│  │ 👥 8/12 spots • Inter.  ││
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
- Sport filter chips (horizontal scroll, single select + "All")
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
- Sport icon + Game title
- Date and time (formatted)
- Venue name + distance
- Spots (current/max) + skill level
- Price badge (if > 0)
- Status badge (Full, Cancelled)

**Styling:**
- Card component with shadow
- Tappable (onPress navigates to detail)
- Disabled appearance if Full/Cancelled

---

### 3. Filter Components

**File: `/components/game/SportFilter.tsx`**

```typescript
interface SportFilterProps {
  selected: SportType | null; // null = All
  onChange: (sport: SportType | null) => void;
}
```

**Features:**
- Horizontal ScrollView
- "All" chip + individual sport chips
- Active state styling
- Scroll to selected on mount

**File: `/components/game/DistanceFilter.tsx`**

```typescript
interface DistanceFilterProps {
  value: number;
  onChange: (distance: number) => void;
}
```

**Options:**
- 5 km, 10 km, 25 km, 50 km
- Uses Select or Picker component

---

### 4. Data Fetching Logic

**In gamesStore - `fetchGames`:**

```typescript
fetchGames: async (userLat: number, userLng: number) => {
  set({ loading: true, error: null });

  try {
    const { sportType, maxDistance } = get().filters;

    // Base query
    let query = supabase
      .from('games')
      .select('*, creator:profiles(*)')
      .eq('status', 'open')
      .gte('scheduled_at', new Date().toISOString())
      .order('scheduled_at', { ascending: true });

    // Sport filter
    if (sportType) {
      query = query.eq('sport_type', sportType);
    }

    const { data, error } = await query;

    if (error) throw error;

    // Calculate distances and filter client-side
    const gamesWithDistance = data
      .map(game => ({
        ...game,
        distance: getDistanceKm(userLat, userLng, game.location_lat, game.location_lng),
      }))
      .filter(game => game.distance <= maxDistance)
      .sort((a, b) => a.distance - b.distance);

    set({ games: gamesWithDistance, loading: false });
  } catch (error) {
    set({ error: error.message, loading: false });
  }
};
```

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

// e.g., "Today • 14:00", "Tomorrow • 10:30", "Dec 28 • 16:00"
```

---

### 7. Navigation to Detail

On GameCard press:
```typescript
router.push(`/game/${game.id}`);
```

This navigates to the game detail screen (PRD 06).

---

## Performance Considerations

- **Pagination**: Load 20 games initially, load more on scroll
- **Caching**: Cache games for 5 minutes
- **Optimistic UI**: Show skeleton while loading
- **Debounce**: Debounce filter changes (300ms)

---

## Files to Create

| File | Purpose |
|------|---------|
| `/app/(tabs)/index.tsx` | Rewrite home as discover screen |
| `/components/game/GameCard.tsx` | Game list card component |
| `/components/game/SportFilter.tsx` | Sport filter chips |
| `/components/game/DistanceFilter.tsx` | Distance dropdown |
| `/lib/date.ts` | Date formatting utilities |

## Files to Modify

| File | Changes |
|------|---------|
| `/stores/gamesStore.ts` | Add fetchGames with filters |

---

## Acceptance Criteria

- [ ] Discover screen shows list of nearby games
- [ ] Sport filter chips work (single select + All)
- [ ] Distance filter works (5/10/25/50 km)
- [ ] Games sorted by date (soonest first)
- [ ] Distance shown on each card
- [ ] Pull to refresh reloads games
- [ ] Empty state shows when no games match
- [ ] Loading skeleton during fetch
- [ ] Tapping game navigates to detail
- [ ] Location permission handled gracefully
