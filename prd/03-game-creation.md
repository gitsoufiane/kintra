# PRD 03: Game Creation

## Overview

Enable users to create new games/activities that other players can discover and join.

## Prerequisites

- PRD 01 completed (database, types)
- PRD 02 completed (profile store)

---

## User Stories

1. **As a user**, I want to create a game so others can find and join me
2. **As a user**, I want to specify the activity type so relevant players find my game
3. **As a user**, I want to set date and time so players know when to show up
4. **As a user**, I want to set a location so players know where to go
5. **As a user**, I want to set max players to control group size

---

## Deliverables

### 1. Games Queries (React Query)

**File: `/hooks/queries/useGames.ts`**

```typescript
// Hook for creating a new game
function useCreateGame() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateGameInput) => createGame(input),
    onSuccess: () => {
      // Invalidate game lists to refetch
      queryClient.invalidateQueries({ queryKey: queryKeys.games.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.myGames.all });
    },
  });
}

// Usage in Create screen:
const { mutate: createGame, isPending } = useCreateGame();

createGame(formData, {
  onSuccess: () => router.push("/(tabs)/my-games"),
  onError: (error) => Alert.alert("Error", error.message),
});
```

**Features:**

- `useCreateGame()` - Mutation with automatic cache invalidation
- Loading state via `isPending`
- Error handling via `onError` callback

---

### 2. Create Game Screen

**File: `/app/(tabs)/create.tsx`**

**Layout:**

```
┌─────────────────────────────┐
│  Create Game                 │
├─────────────────────────────┤
│  Activity *                  │
│  [🎳] [🎾] [🏓] [🎱] [♟️] [🥾]│
├─────────────────────────────┤
│  Title *                     │
│  ┌─────────────────────────┐│
│  │ Sunday Bowling          ││
│  └─────────────────────────┘│
├─────────────────────────────┤
│  Description                 │
│  ┌─────────────────────────┐│
│  │ Casual game, all...     ││
│  └─────────────────────────┘│
├─────────────────────────────┤
│  Date & Time *               │
│  [Dec 28, 2025  ▼] [14:00 ▼]│
├─────────────────────────────┤
│  Venue Name *                │
│  ┌─────────────────────────┐│
│  │ Lucky Strike Lanes      ││
│  └─────────────────────────┘│
│  [📍 Use Current Location]   │
├─────────────────────────────┤
│  Max Players *               │
│  [4 ▼]                       │
├─────────────────────────────┤
│  [     Create Game      ]    │
└─────────────────────────────┘
```

**Form Fields:**

| Field            | Type     | Required | Validation          |
| ---------------- | -------- | -------- | ------------------- |
| activity_type    | Select   | Yes      | One of 6 activities |
| title            | Text     | Yes      | 3-100 chars         |
| description      | Textarea | No       | Max 500 chars       |
| scheduled_at     | DateTime | Yes      | Must be in future   |
| location_name    | Text     | Yes      | 2-100 chars         |
| location_lat/lng | Number   | Yes      | Valid coordinates   |
| max_players      | Number   | Yes      | 2-20                |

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
  keyboardType?: "default" | "numeric";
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

**File: `/components/ui/date-picker.tsx`**

```typescript
interface DatePickerProps {
  label?: string;
  value: Date;
  onChange: (date: Date) => void;
  minimumDate?: Date;
  mode: "date" | "time" | "datetime";
}
```

**File: `/components/game/ActivitySelector.tsx`**

```typescript
interface ActivitySelectorProps {
  value: ActivityType | null;
  onChange: (activity: ActivityType) => void;
  error?: string;
}
```

- Horizontal scrollable list of activity chips with emojis
- Single select mode

---

### 4. Location Picker

**For MVP - Manual Entry + Current Location:**

- User types venue name
- "Use Current Location" button fills in coordinates

**Implementation:**

```typescript
import * as Location from "expo-location";

const getCurrentLocation = async () => {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") {
    throw new Error("Location permission denied");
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
import { z } from "zod";

export const createGameSchema = z.object({
  activity_type: z.enum([
    "bowling",
    "tennis",
    "pickleball",
    "billiards",
    "chess",
    "hiking",
  ]),
  title: z.string().min(3).max(100),
  description: z.string().max(500).optional(),
  scheduled_at: z.date().refine((d) => d > new Date(), "Must be in the future"),
  location_name: z.string().min(2).max(100),
  location_lat: z.number().min(-90).max(90),
  location_lng: z.number().min(-180).max(180),
  max_players: z.number().min(2).max(20),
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

| File                                    | Purpose                   |
| --------------------------------------- | ------------------------- |
| `/hooks/queries/useGames.ts`            | Games React Query hooks   |
| `/lib/queries/api/games.ts`             | Games API functions       |
| `/app/(tabs)/create.tsx`                | Create game form screen   |
| `/components/ui/input.tsx`              | Text input component      |
| `/components/ui/select.tsx`             | Dropdown select component |
| `/components/ui/date-picker.tsx`        | Date/time picker          |
| `/components/game/ActivitySelector.tsx` | Activity type selector    |
| `/lib/validation.ts`                    | Zod schemas               |

## Files to Modify

| File                      | Changes        |
| ------------------------- | -------------- |
| `/app/(tabs)/_layout.tsx` | Add Create tab |

## Dependencies to Install

```bash
yarn add @react-native-community/datetimepicker
```

---

## Acceptance Criteria

- [ ] Create tab appears in navigation
- [ ] All form fields render correctly
- [ ] Activity selector allows single selection
- [ ] Date picker only allows future dates
- [ ] "Use Current Location" requests permission and fills coords
- [ ] Form validates all required fields
- [ ] Validation errors display inline
- [ ] Submit creates game in Supabase
- [ ] User redirected to My Games after success
- [ ] Created game visible in My Games list
