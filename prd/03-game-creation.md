# PRD 03: Game Creation

## Overview
Enable users to create new games/activities that other players can discover and join.

## Prerequisites
- PRD 01 completed (database, types)
- PRD 02 completed (profile store)

---

## User Stories

1. **As a user**, I want to create a game so others can find and join me
2. **As a user**, I want to specify the sport type so relevant players find my game
3. **As a user**, I want to set date and time so players know when to show up
4. **As a user**, I want to set a location so players know where to go
5. **As a user**, I want to set skill level so appropriately skilled players join
6. **As a user**, I want to set max players to control group size
7. **As a user**, I want to optionally set a price if there's a cost to play

---

## Deliverables

### 1. Games Store

**File: `/stores/gamesStore.ts`**

```typescript
interface GamesState {
  games: Game[];
  myGames: Game[];
  loading: boolean;
  error: string | null;
  filters: {
    sportType: SportType | null;
    maxDistance: number;
  };

  // Actions
  fetchGames: (userLat: number, userLng: number) => Promise<void>;
  fetchMyGames: () => Promise<void>;
  createGame: (input: CreateGameInput) => Promise<Game>;
  updateGame: (id: string, updates: Partial<Game>) => Promise<void>;
  deleteGame: (id: string) => Promise<void>;
  setFilters: (filters: Partial<GamesState['filters']>) => void;
}
```

---

### 2. Create Game Screen

**File: `/app/(tabs)/create.tsx`**

**Layout:**
```
┌─────────────────────────────┐
│  Create Game                 │
├─────────────────────────────┤
│  Sport *                     │
│  [Football] [Basketball] ... │
├─────────────────────────────┤
│  Title *                     │
│  ┌─────────────────────────┐│
│  │ Sunday Football Match   ││
│  └─────────────────────────┘│
├─────────────────────────────┤
│  Description                 │
│  ┌─────────────────────────┐│
│  │ Friendly match, all...  ││
│  └─────────────────────────┘│
├─────────────────────────────┤
│  Skill Level *               │
│  [All Levels ▼]              │
├─────────────────────────────┤
│  Date & Time *               │
│  [Dec 28, 2025  ▼] [14:00 ▼]│
├─────────────────────────────┤
│  Venue Name *                │
│  ┌─────────────────────────┐│
│  │ Central Park Field      ││
│  └─────────────────────────┘│
├─────────────────────────────┤
│  Address *                   │
│  ┌─────────────────────────┐│
│  │ 123 Main St, City       ││
│  └─────────────────────────┘│
│  [📍 Use Current Location]   │
├─────────────────────────────┤
│  Max Players *     Duration  │
│  [10 ▼]            [60 min ▼]│
├─────────────────────────────┤
│  Price (leave 0 for free)    │
│  ┌─────────────────────────┐│
│  │ 0                       ││
│  └─────────────────────────┘│
├─────────────────────────────┤
│  [     Create Game      ]    │
└─────────────────────────────┘
```

**Form Fields:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| sport_type | Select | Yes | One of 5 sports |
| title | Text | Yes | 3-100 chars |
| description | Textarea | No | Max 500 chars |
| skill_level | Select | Yes | One of 4 levels |
| scheduled_at | DateTime | Yes | Must be in future |
| location_name | Text | Yes | 2-100 chars |
| location_address | Text | Yes | 5-200 chars |
| location_lat/lng | Number | Yes | Valid coordinates |
| max_players | Number | Yes | 2-50 |
| duration_minutes | Number | No | 30-480 |
| price | Number | No | 0+ |

---

### 3. Form Components

**File: `/components/ui/input.tsx`**
```typescript
interface InputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'numeric' | 'decimal-pad';
}
```

**File: `/components/ui/select.tsx`**
```typescript
interface SelectProps<T> {
  label?: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  error?: string;
}
```
- Uses React Native Picker or custom modal

**File: `/components/ui/date-picker.tsx`**
```typescript
interface DatePickerProps {
  label?: string;
  value: Date;
  onChange: (date: Date) => void;
  minimumDate?: Date;
  mode: 'date' | 'time' | 'datetime';
}
```
- Uses `@react-native-community/datetimepicker`

**File: `/components/game/SportSelector.tsx`**
```typescript
interface SportSelectorProps {
  value: SportType | null;
  onChange: (sport: SportType) => void;
  error?: string;
}
```
- Horizontal scrollable list of sport chips
- Single select mode

---

### 4. Location Picker

**For MVP - Manual Entry:**
- User types venue name and address
- "Use Current Location" button fills in coordinates
- Geocoding deferred to post-MVP

**Implementation:**
```typescript
// Get current location
import * as Location from 'expo-location';

const getCurrentLocation = async () => {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Location permission denied');
  }
  const location = await Location.getCurrentPositionAsync({});
  return {
    lat: location.coords.latitude,
    lng: location.coords.longitude,
  };
};
```

---

### 5. Form Validation Schema

**Using Zod:**
```typescript
import { z } from 'zod';

export const createGameSchema = z.object({
  sport_type: z.enum(['football', 'basketball', 'volleyball', 'tennis', 'padel']),
  title: z.string().min(3).max(100),
  description: z.string().max(500).optional(),
  skill_level: z.enum(['beginner', 'intermediate', 'advanced', 'all_levels']),
  scheduled_at: z.date().refine(d => d > new Date(), 'Must be in the future'),
  location_name: z.string().min(2).max(100),
  location_address: z.string().min(5).max(200),
  location_lat: z.number().min(-90).max(90),
  location_lng: z.number().min(-180).max(180),
  max_players: z.number().min(2).max(50),
  duration_minutes: z.number().min(30).max(480).optional(),
  price: z.number().min(0).optional(),
});
```

---

### 6. Update Navigation

**File: `/app/(tabs)/_layout.tsx`**
- Add Create tab with Plus icon
- Position as second tab

---

## Success Flow

1. User opens Create tab
2. Fills in form fields
3. Taps "Create Game"
4. Form validates
5. Game created in Supabase
6. User navigated to My Games tab
7. Success toast shown
8. New game appears in My Games list

## Error Handling

- Field validation errors shown inline
- Network errors show toast/alert
- Duplicate prevention (disable button while submitting)

---

## Files to Create

| File | Purpose |
|------|---------|
| `/stores/gamesStore.ts` | Games state management |
| `/app/(tabs)/create.tsx` | Create game form screen |
| `/components/ui/input.tsx` | Text input component |
| `/components/ui/select.tsx` | Dropdown select component |
| `/components/ui/date-picker.tsx` | Date/time picker |
| `/components/game/SportSelector.tsx` | Sport type selector |
| `/lib/validation.ts` | Zod schemas |

## Files to Modify

| File | Changes |
|------|---------|
| `/app/(tabs)/_layout.tsx` | Add Create tab |

## Dependencies to Install

```bash
yarn add @react-native-community/datetimepicker
```

---

## Acceptance Criteria

- [ ] Create tab appears in navigation
- [ ] All form fields render correctly
- [ ] Sport selector allows single selection
- [ ] Date picker only allows future dates
- [ ] "Use Current Location" requests permission and fills coords
- [ ] Form validates all required fields
- [ ] Validation errors display inline
- [ ] Submit creates game in Supabase
- [ ] User redirected to My Games after success
- [ ] Created game visible in My Games list
