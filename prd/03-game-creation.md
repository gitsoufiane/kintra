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

### 1. Games Queries (React Query) [COMPLETED]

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
  onSuccess: () => router.back(), // Navigate back to My Hangouts
  onError: (error) => Alert.alert("Error", error.message),
});
```

**Features:**

- `useCreateGame()` - Mutation with automatic cache invalidation
- Loading state via `isPending`
- Error handling via `onError` callback

---

### 2. Create Hangout Screen [COMPLETED]

**File: `/app/hangout/create.tsx`** (accessed via FAB on My Hangouts screen)

**Layout:**

```
┌─────────────────────────────┐
│  Create Hangout       [Back]│
├─────────────────────────────┤
│  Activity *                  │
│  [🎳 Bowling] [🎾 Tennis]... │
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
│  [Wed, Dec 28, 2025 at 2:00 PM]│
├─────────────────────────────┤
│  Venue Name *                │
│  ┌─────────────────────────┐│
│  │ Lucky Strike Lanes      ││
│  └─────────────────────────┘│
│  [📍 Use Current Location ●] │
├─────────────────────────────┤
│  Max Players *               │
│  [4 players ▼]               │
├─────────────────────────────┤
│  [    Create Hangout    ]    │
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

**Existing Components (Reused):**

- `/components/ui/input.tsx` - Text input
- `/components/ui/textarea.tsx` - Multi-line text input
- `/components/ui/select.tsx` - Dropdown select (for max players)
- `/components/ui/label.tsx` - Form field labels
- `/components/ui/button.tsx` - Submit button

**New Components Created:**

**File: `/components/ui/date-picker.tsx`** [CREATED]

```typescript
interface DatePickerProps {
  value: Date;
  onChange: (date: Date) => void;
  minimumDate?: Date;
  maximumDate?: Date;
  mode?: "date" | "time" | "datetime";
  placeholder?: string;
  className?: string;
}
```

- Uses `@react-native-community/datetimepicker`
- iOS: Inline spinner picker with Done button
- Android: Native date/time dialogs
- Shows formatted date/time in pressable trigger

**File: `/components/game/ActivitySelector.tsx`** [CREATED]

```typescript
interface ActivitySelectorProps {
  value: ActivityType | null;
  onChange: (activity: ActivityType) => void;
  error?: string;
  className?: string;
}
```

- Horizontal ScrollView with pressable badges
- Shows emoji + label for each activity
- Visual feedback for selected state (primary color)
- Uses constants from `/lib/constants.ts`

---

### 4. Location Picker [IMPLEMENTED]

**For MVP - Manual Entry + Current Location:**

- User types venue name in text input
- "Use Current Location" button fetches GPS coordinates
- Visual indicator shows when location is set

**Implementation (in create.tsx):**

```typescript
import * as Location from "expo-location";

const handleGetCurrentLocation = async () => {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") {
    Alert.alert("Permission Denied", "Location permission is required.");
    return;
  }
  const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  setValue("location_lat", location.coords.latitude);
  setValue("location_lng", location.coords.longitude);
};
```

---

### 5. Form Validation Schema [CREATED]

**File: `/lib/validation.ts`**

```typescript
import { z } from "zod";

export const createGameSchema = z.object({
  activity_type: z.enum(
    ["bowling", "tennis", "pickleball", "billiards", "chess", "hiking"],
    { required_error: "Please select an activity" },
  ),
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be less than 100 characters"),
  description: z
    .string()
    .max(500, "Description must be less than 500 characters")
    .optional()
    .or(z.literal("")),
  scheduled_at: z.date({ required_error: "Please select a date and time" }),
  location_name: z
    .string()
    .min(2, "Venue name must be at least 2 characters")
    .max(100, "Venue name must be less than 100 characters"),
  location_lat: z.number({ required_error: "Location is required" }),
  location_lng: z.number({ required_error: "Location is required" }),
  max_players: z.number().min(2).max(20),
});

export type CreateGameFormData = z.infer<typeof createGameSchema>;
```

---

### 6. Navigation [ALREADY IMPLEMENTED]

**Access via FAB (Floating Action Button):**

- FAB exists on My Hangouts screen (`/app/(tabs)/my-hangouts.tsx`)
- Navigates to `/hangout/create`
- Header shows "Create Hangout" with back button

**No tab modification needed** - FAB approach provides cleaner UX.

---

## Success Flow

1. User taps FAB on My Hangouts screen
2. Create Hangout screen opens with form
3. User selects activity type (horizontal scroll)
4. User fills in title, optional description
5. User selects date and time (minimum 1 hour from now)
6. User enters venue name
7. User taps "Use Current Location" to set coordinates
8. User selects max players from dropdown
9. User taps "Create Hangout"
10. Form validates all fields
11. Game created in Supabase
12. Success alert shown
13. User navigates back to My Hangouts
14. New hangout appears in list

## Error Handling

- Field validation errors shown inline below each field
- Network errors show alert dialog
- Duplicate prevention (button disabled while submitting)
- Loading indicator shown during submission

---

## Files Created

| File                                    | Purpose                       | Status  |
| --------------------------------------- | ----------------------------- | ------- |
| `/hooks/queries/useGames.ts`            | Games React Query hooks       | Existed |
| `/lib/queries/api/games.ts`             | Games API functions           | Existed |
| `/app/hangout/create.tsx`               | Create hangout form screen    | Updated |
| `/components/ui/input.tsx`              | Text input component          | Existed |
| `/components/ui/select.tsx`             | Dropdown select component     | Existed |
| `/components/ui/date-picker.tsx`        | Date/time picker              | Created |
| `/components/game/ActivitySelector.tsx` | Activity type selector        | Created |
| `/components/game/index.ts`             | Game components barrel export | Created |
| `/lib/validation.ts`                    | Zod validation schemas        | Created |

## Dependencies Installed

```bash
npx expo install expo-location @react-native-community/datetimepicker
```

---

## Acceptance Criteria

### Navigation & Access

- [x] FAB on My Hangouts screen navigates to create form
- [x] Back navigation returns to My Hangouts
- [x] Header shows "Create Hangout" title

### Form Fields

- [x] Activity selector shows 6 activities with emojis in horizontal scroll
- [x] Activity selector has visual feedback for selected state
- [x] Title input with placeholder and 100 char limit
- [x] Description textarea (optional) with 500 char limit
- [x] Date picker shows formatted date and time
- [x] Date picker only allows future dates (minimum: now + 1 hour)
- [x] Time picker allows selection
- [x] Venue name input with placeholder
- [x] "Use Current Location" button with loading state
- [x] Location indicator shows when coordinates are set
- [x] Max players select dropdown with options 2-20

### Validation

- [x] All required fields show error on submit if empty
- [x] Title: 3-100 characters with inline error
- [x] Description: Max 500 characters (optional)
- [x] Scheduled date: Must be in future
- [x] Location name: 2-100 characters
- [x] Location coordinates: Required with inline error
- [x] Max players: 2-20
- [x] Activity type: One of 6 options
- [x] Inline error messages display below fields

### Form UX

- [x] Submit button labeled "Create Hangout"
- [x] Submit button disabled while submitting
- [x] Button text changes to "Creating..." during submission
- [x] Form uses react-hook-form for state management
- [x] Form uses zod for validation via zodResolver
- [x] KeyboardAvoidingView for proper keyboard handling
- [x] ScrollView for scrolling on small screens

### Integration

- [x] useCreateGame() mutation used for submission
- [x] On success: Alert shown with "Hangout created successfully!"
- [x] On success: Navigate back to My Hangouts tab
- [x] On error: Alert shown with error message
- [x] Created game appears in My Hangouts list (via cache invalidation)

### Accessibility

- [x] All fields have accessible labels via Label component
- [x] Error messages readable below fields
- [x] Touch targets meet minimum size requirements
