# PRD 02: User Profiles

## Overview

Implement user profile management - viewing and editing profile information including avatar, bio, contact preferences, preferred activities, and skill levels.

## Prerequisites

- PRD 01 completed (database tables, types, storage bucket)

---

## User Stories

1. **As a user**, I want to see my profile so I can verify my information
2. **As a user**, I want to edit my display name so others can identify me
3. **As a user**, I want to sign out from my account
4. **As a user**, I want to upload a profile photo so others can recognize me
5. **As a user**, I want to add a bio so others can learn about me
6. **As a user**, I want to set my contact preference so others know how to reach me
7. **As a user**, I want to select my preferred activities so I can be matched with relevant games
8. **As a user**, I want to set my skill level for each activity so others know my experience

---

## Deliverables

### 1. Profile Queries (React Query)

**File: `/hooks/queries/useProfile.ts`**

```typescript
// Hook for current user's profile with skill levels
function useCurrentProfile() {
  const { user } = useAuthStore();
  return useQuery({
    queryKey: queryKeys.profiles.current(),
    queryFn: fetchCurrentProfileWithSkills,
    enabled: !!user,
  });
}

// Mutation hook for updating profile
function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => updateProfile(input),
    onSuccess: (updatedProfile) => {
      queryClient.setQueryData(queryKeys.profiles.current(), updatedProfile);
    },
  });
}

// Mutation hook for uploading avatar
function useUploadAvatar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: uploadAvatar,
    onSuccess: (avatarUrl) => {
      queryClient.setQueryData(
        queryKeys.profiles.current(),
        (old: Profile) => ({
          ...old,
          avatar_url: avatarUrl,
        }),
      );
    },
  });
}

// Mutation hook for upserting skill levels
function useUpsertSkillLevels() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: upsertSkillLevels,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.profiles.current() });
    },
  });
}
```

**Features:**

- `useCurrentProfile()` - Fetch current user's profile without skill levels
- `useCurrentProfileWithSkills()` - Fetch current user's profile with skill levels
- `useUpdateProfile()` - Mutation with cache update on success
- `useUploadAvatar()` - Upload avatar to Supabase Storage
- `useDeleteAvatar()` - Delete avatar from Supabase Storage
- `useUpsertSkillLevels()` - Update skill levels for activities
- `useDeleteSkillLevels()` - Delete skill levels for removed activities
- `useGamesPlayedCount()` - Fetch count of games user has participated in
- Loading/error states provided by React Query

---

### 2. Profile Screen

**File: `/app/(tabs)/profile.tsx`**

**Layout:**

```
┌─────────────────────────────┐
│     [Avatar Image/Initials]  │
│         Display Name         │
│                              │
│       "Bio text here..."     │
│                              │
│  Preferred: Tennis, Bowling  │
│  Skills: Tennis (Advanced)   │
├─────────────────────────────┤
│  Edit Profile               >│
├─────────────────────────────┤
│  [Sign Out]                  │
└─────────────────────────────┘
```

**Features:**

- Display avatar image (or fallback to initials)
- Display name
- Bio text (truncated if long, max 2 lines)
- Preferred activities as tags/chips
- Skill levels for each preferred activity
- Navigation to edit profile
- Sign out button

---

### 3. Edit Profile Screen

**File: `/app/profile/edit.tsx`**

**Layout (Scrollable):**

```
┌─────────────────────────────┐
│  ←  Edit Profile      [Save]│
├─────────────────────────────┤
│       [Avatar Image]         │
│   [Change Photo] [Remove]    │
├─────────────────────────────┤
│  Display Name                │
│  [____________________]      │
│                              │
│  Bio                         │
│  [____________________]      │
│  [____________________]      │
│  [____________________]      │
│                     125/500  │
├─────────────────────────────┤
│  Contact Information         │
│                              │
│  Phone Number                │
│  [____________________]      │
│                              │
│  Contact Preference          │
│  ( ) In-app only             │
│  ( ) Phone                   │
│  ( ) Both                    │
├─────────────────────────────┤
│  Preferred Activities        │
│  [x] Bowling    [ ] Tennis   │
│  [ ] Pickleball [x] Billiards│
│  [ ] Chess      [ ] Hiking   │
├─────────────────────────────┤
│  Skill Levels                │
│  (Only for selected activities)
│                              │
│  Bowling                     │
│  [Beginner      v]           │
│                              │
│  Billiards                   │
│  [Intermediate  v]           │
└─────────────────────────────┘
```

**Sections:**

1. **Avatar Section** - Profile image with change/remove buttons
2. **Basic Info** - Display name (required), bio with character counter
3. **Contact Info** - Phone number (optional), contact preference radio buttons
4. **Preferred Activities** - Checkbox grid for all 6 activities
5. **Skill Levels** - Dropdown for each selected preferred activity

**Features:**

- Avatar picker with camera/gallery options
- Display name validation (2-50 characters, required)
- Bio textarea with 500 character limit and live counter
- Phone number input (optional, E.164 format validation)
- Contact preference radio group (default: in_app)
- Activity checkboxes with emoji labels
- Skill level dropdowns (only shown for selected activities)
- Save button validates and updates profile + skill levels
- Cancel/back navigates without saving
- Loading state while saving

---

### 4. Components

**File: `/components/profile/ProfileHeader.tsx`**

- Displays avatar with gradient ring effect
- Shows display name and bio
- Initials fallback for no avatar

---

**File: `/components/profile/ProfileStats.tsx`**

- Three stat cards: Games, Activities, Member Since
- Uses `formatMonthYear()` utility for date formatting

---

**File: `/components/profile/ProfileCompletion.tsx`**

- Shows profile completion percentage with progress bar
- Calculates completion based on: display name, avatar, bio, phone, activities, skill levels
- Tappable to navigate to edit screen
- Hides when profile is 100% complete

---

**File: `/components/profile/AvatarPicker.tsx`**

```typescript
interface AvatarPickerProps {
  currentImageUrl?: string | null;
  name: string;
  onImageSelected: (asset: ImagePickerAsset) => void;
  onRemove: () => void;
  isUploading?: boolean;
}
```

- Displays current avatar or placeholder
- "Change Photo" button opens image picker (camera/gallery)
- "Remove" button clears avatar
- Loading state during upload
- Uses `expo-image-picker`

---

**File: `/components/profile/ActivityCheckbox.tsx`**

```typescript
interface ActivityCheckboxProps {
  activity: ActivityType;
  checked: boolean;
  onToggle: (activity: ActivityType) => void;
}
```

- Checkbox with activity emoji and label
- Uses ACTIVITIES constant for display

---

**File: `/components/profile/SkillLevelPicker.tsx`**

```typescript
interface SkillLevelPickerProps {
  activity: ActivityType;
  value: SkillLevel;
  onChange: (level: SkillLevel) => void;
}
```

- Dropdown/picker for skill level selection
- Shows activity name and emoji as label
- Uses SKILL_LEVELS constant for options

---

**File: `/components/profile/CharacterCounter.tsx`**

```typescript
interface CharacterCounterProps {
  current: number;
  max: number;
}
```

- Shows "current/max" character count
- Changes color when approaching/exceeding limit (gray → orange → red)

---

### 5. Profile API Functions

**File: `/lib/queries/api/profiles.ts`**

```typescript
// Fetch profile with skill levels
async function fetchCurrentProfileWithSkills(): Promise<Profile> {
  const user = await getCurrentUser();
  const { data, error } = await supabase
    .from("profiles")
    .select("*, skill_levels:profile_skill_levels(*)")
    .eq("id", user.id)
    .single();
  if (error) throw error;
  return data;
}

// Upload avatar to Supabase Storage
async function uploadAvatar(file: ImagePickerAsset): Promise<string> {
  const user = await getCurrentUser();
  const fileExt = file.uri.split(".").pop();
  const filePath = `${user.id}/avatar.${fileExt}`;

  const { error } = await supabase.storage
    .from("avatars")
    .upload(filePath, file, { upsert: true });
  if (error) throw error;

  const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
  return data.publicUrl;
}

// Delete avatar from storage
async function deleteAvatar(): Promise<void> {
  const user = await getCurrentUser();
  await supabase.storage.from("avatars").remove([`${user.id}/avatar.*`]);
}

// Upsert skill levels
async function upsertSkillLevels(
  skills: UpsertSkillLevelInput[],
): Promise<ProfileSkillLevel[]> {
  const user = await getCurrentUser();
  const { data, error } = await supabase
    .from("profile_skill_levels")
    .upsert(
      skills.map((s) => ({
        profile_id: user.id,
        activity_type: s.activity_type,
        skill_level: s.skill_level,
        updated_at: new Date().toISOString(),
      })),
      { onConflict: "profile_id,activity_type" },
    )
    .select();
  if (error) throw error;
  return data;
}

// Delete skill levels for removed activities
async function deleteSkillLevels(activityTypes: ActivityType[]): Promise<void> {
  const user = await getCurrentUser();
  await supabase
    .from("profile_skill_levels")
    .delete()
    .eq("profile_id", user.id)
    .in("activity_type", activityTypes);
}
```

---

### 6. Update Navigation

**File: `/app/(tabs)/_layout.tsx`**

- Add Profile tab with User icon
- Position as last tab

**File: `/app/_layout.tsx`**

- Add `profile/edit` screen to stack

---

## Validation Rules

### Edit Profile Form Schema (Zod)

```typescript
const editProfileSchema = z
  .object({
    display_name: z
      .string()
      .min(2, "Display name must be at least 2 characters")
      .max(50, "Display name must be at most 50 characters"),

    bio: z
      .string()
      .max(500, "Bio must be at most 500 characters")
      .optional()
      .nullable(),

    phone_number: z
      .string()
      .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number format")
      .optional()
      .nullable()
      .or(z.literal("")),

    contact_preference: z.enum(["in_app", "phone", "both"]),
  })
  .superRefine((data, ctx) => {
    // Phone number is required when contact preference is "phone" or "both"
    if (
      (data.contact_preference === "phone" ||
        data.contact_preference === "both") &&
      (!data.phone_number || data.phone_number.length === 0)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Phone number is required for this contact preference",
        path: ["phone_number"],
      });
    }
  });
```

Note: `preferred_activities` and `skill_levels` are managed outside the form schema in local state.

### Avatar Upload Validation

- Max file size: 5MB
- Allowed types: image/jpeg, image/png, image/webp
- Max dimensions: 1024x1024 (resize if larger)

### Conditional Rules

- Phone number required if `contact_preference` is "phone" or "both"
- Skill levels can only be set for activities in `preferred_activities`

---

## UI Specifications

### Avatar

- Circle with uploaded image or user's initials
- Background color based on name hash (for initials fallback)
- Lucide icon `User` as fallback when no name

### Colors

- Sign out button: Red/destructive variant
- Character counter: Gray when under limit, orange at 80%, red at 100%

---

## Files to Create

| File                                        | Purpose                           |
| ------------------------------------------- | --------------------------------- |
| `/hooks/queries/useProfile.ts`              | Profile React Query hooks         |
| `/lib/queries/api/profiles.ts`              | Profile API functions             |
| `/app/(tabs)/profile.tsx`                   | Profile tab screen                |
| `/app/profile/edit.tsx`                     | Edit profile screen               |
| `/app/profile/_layout.tsx`                  | Profile stack layout              |
| `/components/profile/ProfileHeader.tsx`     | Avatar + name + bio display       |
| `/components/profile/ProfileStats.tsx`      | Stats display (games, activities) |
| `/components/profile/ProfileCompletion.tsx` | Profile completion progress bar   |
| `/components/profile/AvatarPicker.tsx`      | Image picker for avatar upload    |
| `/components/profile/ActivityCheckbox.tsx`  | Activity selection checkbox       |
| `/components/profile/SkillLevelPicker.tsx`  | Skill level dropdown              |
| `/components/profile/ActivityBadgeList.tsx` | Activity badges display           |
| `/components/profile/SkillLevelList.tsx`    | Skill levels read-only display    |
| `/components/profile/CharacterCounter.tsx`  | Bio character count display       |
| `/components/profile/index.ts`              | Component exports                 |

## Files to Modify

| File                        | Changes                                             |
| --------------------------- | --------------------------------------------------- |
| `/app/(tabs)/_layout.tsx`   | Add Profile tab                                     |
| `/app/_layout.tsx`          | Add profile stack routes                            |
| `/types/index.ts`           | Add new types (SkillLevel, ContactPreference, etc.) |
| `/lib/constants.ts`         | Add SKILL_LEVELS, CONTACT_PREFERENCES               |
| `/lib/queries/queryKeys.ts` | Add skill levels query keys                         |

## Dependencies to Add

```bash
npx expo install expo-image-picker
```

---

## Additional Features (Phase 2)

### 7. Location Section

**User Stories:**

- As a user, I want to display my city/neighborhood so local players can find me
- As a user, I want to use GPS to auto-fill my location

**Database Fields:**

```sql
ALTER TABLE profiles
ADD COLUMN city TEXT,
ADD COLUMN neighborhood TEXT;
```

**Edit Profile - Location Section:**

```
┌─────────────────────────────┐
│  Location                    │
│                              │
│  City                        │
│  [____________________]      │
│                              │
│  Neighborhood                │
│  [____________________]      │
│                              │
│  [📍 Use Current Location]   │
└─────────────────────────────┘
```

**Features:**

- City text input (max 100 chars, optional)
- Neighborhood text input (max 100 chars, optional)
- "Use Current Location" button uses GPS + reverse geocoding
- Location displayed on profile view below bio with MapPin icon
- Location included in profile completion calculation (10% weight)

**Component: `/components/profile/LocationInput.tsx`**

```typescript
interface LocationInputProps {
  city: string;
  neighborhood: string;
  onCityChange: (city: string) => void;
  onNeighborhoodChange: (neighborhood: string) => void;
  onUseCurrentLocation: () => void;
  isLoadingLocation?: boolean;
}
```

---

### 8. UX Improvements

**Save Feedback:**

Replace Alert.alert with visual feedback:

```typescript
// Show success state briefly, then navigate
setIsSaved(true); // Checkmark on button
await delay(500);
router.back();
```

**Loading State:**

Add semi-transparent overlay during save with spinner.

---

## Files to Create (Phase 2)

| File                                         | Purpose                         |
| -------------------------------------------- | ------------------------------- |
| `/components/profile/LocationInput.tsx`      | Location input with GPS         |
| `/components/profile/ProfileSkeleton.tsx`    | Skeleton loading for profile    |
| `/components/profile/CompletionItem.tsx`     | Completion checklist item       |
| `/components/profile/ActivityCard.tsx`       | Grid activity display           |
| `/components/ui/loading-overlay.tsx`         | Save loading overlay            |
| `/components/ui/success-checkmark.tsx`       | Animated success feedback       |

## Files to Modify (Phase 2)

| File                                         | Changes                               |
| -------------------------------------------- | ------------------------------------- |
| `/types/index.ts`                            | Add city, neighborhood fields         |
| `/lib/constants.ts`                          | Add CITY/NEIGHBORHOOD_MAX_LENGTH      |
| `/app/profile/edit.tsx`                      | Add location section, loading overlay |
| `/app/(tabs)/profile.tsx`                    | Skeleton, pull-to-refresh, layout     |
| `/components/profile/ProfileCompletion.tsx`  | Enhanced UI, 100% celebration state   |
| `/components/profile/ActivityBadgeList.tsx`  | Add grid layout option                |

---

## Acceptance Criteria

- [x] Profile screen shows avatar (image or initials), display name, bio, preferred activities, skill levels
- [x] Can upload/remove avatar photo
- [x] Can edit display name (2-50 chars, required)
- [x] Can edit bio (max 500 chars, optional)
- [x] Can set phone number and contact preference
- [x] Can select preferred activities (checkboxes)
- [x] Can set skill level for each preferred activity
- [x] Sign out works and redirects to auth
- [x] Profile tab appears in bottom navigation
- [x] Form validation works correctly (including conditional phone validation)
- [x] No TypeScript errors
- [x] Profile completion indicator shows progress
- [x] Games played stat shows actual count from database

### Phase 2 Acceptance Criteria

- [x] Can set city and neighborhood in edit profile
- [x] "Use Current Location" button auto-fills city via GPS
- [x] Location displays on profile view with MapPin icon
- [x] Location included in profile completion percentage
- [ ] Profile screen shows skeleton loading state
- [ ] Pull-to-refresh works on profile screen
- [ ] Save shows visual feedback (checkmark + overlay) instead of alert
- [ ] Profile completion shows celebration when 100% complete
- [ ] Activities display in grid layout with skill badges
