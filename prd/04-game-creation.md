# PRD 04: Game Creation

## Overview

Enable users to create new games/hangouts with activity type, location (via interactive map picker), date/time, skill level, and max players.

---

## Prerequisites

- PRD 01 completed (database, types)
- PRD 03 completed (profile hooks)

---

## User Stories

1. **As a user**, I want to create a hangout so others can find and join me
2. **As a user**, I want to specify the activity type and skill level
3. **As a user**, I want to set a date and time for the hangout
4. **As a user**, I want to pick a location on a map
5. **As a user**, I want to set the maximum number of players
6. **As a user**, I want to edit my hangouts if details change

---

## Screens

### Create Hangout Screen

**File:** `/app/hangout/create.tsx`

**Layout:**

```
┌─────────────────────────────┐
│  ← Create Hangout           │
├─────────────────────────────┤
│  Activity *                 │
│  [🎳] [🎾] [🏓] [🎱] [♟️] [🥾]│
├─────────────────────────────┤
│  Skill Level *              │
│  [Beginner] [Intermediate] [Advanced]│
├─────────────────────────────┤
│  Max Players *              │
│  [____4____]                │
├─────────────────────────────┤
│  Title *                    │
│  [____________________]     │
├─────────────────────────────┤
│  Description                │
│  [____________________]     │
│  [____________________]     │
├─────────────────────────────┤
│  Date & Time *              │
│  [Dec 28, 2025 at 2:00 PM]  │
├─────────────────────────────┤
│  Location *                 │
│  [Select Location      →]   │
│  📍 Lucky Strike Lanes      │
│     (37.7749, -122.4194)    │
├─────────────────────────────┤
│  [    Create Hangout     ]  │
└─────────────────────────────┘
```

**Form Fields:**

| Field         | Type        | Required | Validation                     |
| ------------- | ----------- | -------- | ------------------------------ |
| activity_type | Select      | Yes      | One of 6 activities            |
| skill_level   | Select      | Yes      | beginner/intermediate/advanced |
| max_players   | Number      | Yes      | 2-20                           |
| title         | Text        | Yes      | 3-100 chars                    |
| description   | Textarea    | No       | Max 500 chars                  |
| scheduled_at  | DateTime    | Yes      | Min 1 hour from now            |
| location\_\*  | Coordinates | Yes      | Valid lat/lng from map         |

---

### Location Picker Screen

**File:** `/app/hangout/pick-location.tsx`

**Layout:**

```
┌─────────────────────────────┐
│  ← Select Location          │
├─────────────────────────────┤
│                             │
│    ┌─────────────────────┐  │
│    │                     │  │
│    │     [MAP VIEW]      │  │
│    │                     │  │
│    │         📍          │  │ ← Pin at center
│    │                     │  │
│    │                     │  │
│    └─────────────────────┘  │
│                             │
├─────────────────────────────┤
│  📍 Lucky Strike Lanes      │
│     123 Main St, San Fran..│
│                             │
│  Lat: 37.7749               │
│  Lng: -122.4194             │
│                             │
│  [   Confirm Location    ]  │
└─────────────────────────────┘
```

**Features:**

- React Native Maps with user location tracking
- Red pin overlay at center of map (doesn't move)
- Draggable map to position pin
- Reverse geocoding on region change (debounced 500ms)
- Address display in bottom card
- Coordinates display
- Confirm button saves to store and navigates back

---

### Edit Hangout Screen

**File:** `/app/hangout/[id]/edit.tsx`

Same layout as Create but:

- Pre-populated with existing values
- Title: "Edit Hangout"
- Button: "Save Changes"
- Uses `useUpdateGame` mutation

---

## Components

| Component          | File                                      | Purpose                 |
| ------------------ | ----------------------------------------- | ----------------------- |
| ActivitySelector   | `/components/game/ActivitySelector.tsx`   | Activity type selection |
| SkillLevelSelector | `/components/game/SkillLevelSelector.tsx` | Skill level selection   |
| DatePicker         | `/components/ui/DatePicker.tsx`           | Date/time picker        |

---

## Data Layer

### State Management

**Location Picker Store (Zustand):**

**File:** `/stores/locationPickerStore.ts`

```typescript
interface LocationPickerState {
  selectedLocation: {
    latitude: number;
    longitude: number;
    name: string;
  } | null;
  setSelectedLocation: (
    location: LocationPickerState["selectedLocation"],
  ) => void;
  clearSelectedLocation: () => void;
}
```

### Hooks

**File:** `/hooks/queries/useGames.ts`

| Hook                    | Purpose                  |
| ----------------------- | ------------------------ |
| `useCreateGame()`       | Create new game mutation |
| `useUpdateGame(gameId)` | Update game mutation     |

### API Functions

**File:** `/lib/queries/api/games.ts`

```typescript
async function createGame(input: CreateGameInput): Promise<Game>;
async function updateGame(
  gameId: string,
  updates: Partial<Game>,
): Promise<Game>;
```

---

## Validation Rules

**File:** `/lib/validation.ts`

```typescript
export const createGameSchema = z.object({
  activity_type: z.enum(
    ["bowling", "tennis", "pickleball", "billiards", "chess", "hiking"],
    { error: () => "Please select an activity" },
  ),
  skill_level: z.enum(["beginner", "intermediate", "advanced"], {
    error: () => "Please select a skill level",
  }),
  max_players: z
    .number()
    .min(2, "Minimum 2 players")
    .max(20, "Maximum 20 players"),
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be less than 100 characters"),
  description: z
    .string()
    .max(500, "Description must be less than 500 characters")
    .optional()
    .or(z.literal("")),
  scheduled_at: z.date({ error: () => "Please select a date and time" }),
  location_name: z.string().min(2, "Venue name must be at least 2 characters"),
  location_lat: z.number().min(-90).max(90),
  location_lng: z.number().min(-180).max(180),
});
```

---

## Location Flow

```mermaid
sequenceDiagram
    actor User
    participant Form as Create Form
    participant Picker as Location Picker
    participant Store as Location Store
    participant Geocode as Reverse Geocode API

    User->>Form: Tap "Select Location"
    Form->>Picker: Navigate with initial coords
    Picker->>User: Show map centered on user
    User->>Picker: Drag map to position
    Picker->>Geocode: Reverse geocode center
    Geocode-->>Picker: Return address
    Picker->>User: Show address in card
    User->>Picker: Tap "Confirm"
    Picker->>Store: Save location
    Picker->>Form: Navigate back
    Form->>Store: Read location
    Form->>User: Show selected location
```

---

## Files Summary

### Create

| File                                      | Purpose                  |
| ----------------------------------------- | ------------------------ |
| `/app/hangout/_layout.tsx`                | Hangout stack layout     |
| `/app/hangout/create.tsx`                 | Create hangout form      |
| `/app/hangout/pick-location.tsx`          | Map location picker      |
| `/app/hangout/[id]/_layout.tsx`           | Game detail stack layout |
| `/app/hangout/[id]/edit.tsx`              | Edit hangout form        |
| `/stores/locationPickerStore.ts`          | Location picker state    |
| `/components/game/ActivitySelector.tsx`   | Activity type selection  |
| `/components/game/SkillLevelSelector.tsx` | Skill level selection    |
| `/components/ui/DatePicker.tsx`           | Date/time picker         |

### Modify

| File                         | Changes                    |
| ---------------------------- | -------------------------- |
| `/hooks/queries/useGames.ts` | Add useCreateGame          |
| `/lib/queries/api/games.ts`  | Add createGame, updateGame |
| `/lib/validation.ts`         | Add createGameSchema       |

---

## Dependencies

```bash
npx expo install react-native-maps expo-location @react-native-community/datetimepicker
```

---

## Acceptance Criteria

- [x] Create form accessible via FAB on My Hangouts
- [x] Activity selector shows 6 activities with emojis
- [x] Skill level selector with 3 options
- [x] Max players input (1-99)
- [x] Title input (3-100 chars)
- [x] Description textarea (optional, 500 chars)
- [x] Date picker with minimum 1 hour from now
- [x] Location picker with interactive map
- [x] Map shows red pin at center
- [x] Reverse geocoding shows address
- [x] Confirm saves location to store
- [x] Form validation with inline errors
- [x] Submit button shows loading state
- [x] Success alert and navigation back
- [x] Edit screen pre-populated with values
- [x] Edit updates game successfully
- [x] No TypeScript errors
