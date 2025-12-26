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

- `useCurrentProfile()` - Fetch current user's profile with skill levels
- `useUpdateProfile()` - Mutation with cache update on success
- `useUploadAvatar()` - Upload avatar to Supabase Storage
- `useUpsertSkillLevels()` - Update skill levels for activities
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

**File: `/components/profile/Avatar.tsx`**

```typescript
interface AvatarProps {
  name: string;
  imageUrl?: string | null;
  size?: "sm" | "md" | "lg";
}
```

- Displays uploaded image if available
- Falls back to initials from display_name
- Background color based on name hash
- Sizes: sm (40px), md (80px), lg (120px)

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

**File: `/components/ui/CharacterCounter.tsx`**

```typescript
interface CharacterCounterProps {
  current: number;
  max: number;
}
```

- Shows "current/max" character count
- Changes color when approaching/exceeding limit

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
const editProfileSchema = z.object({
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

  contact_preference: z.enum(["in_app", "phone", "both"]).default("in_app"),

  preferred_activities: z
    .array(
      z.enum([
        "bowling",
        "tennis",
        "pickleball",
        "billiards",
        "chess",
        "hiking",
      ]),
    )
    .default([]),

  skill_levels: z
    .array(
      z.object({
        activity_type: z.enum([
          "bowling",
          "tennis",
          "pickleball",
          "billiards",
          "chess",
          "hiking",
        ]),
        skill_level: z.enum(["beginner", "intermediate", "advanced"]),
      }),
    )
    .optional(),
});
```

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

| File                                       | Purpose                                      |
| ------------------------------------------ | -------------------------------------------- |
| `/hooks/queries/useProfile.ts`             | Profile React Query hooks                    |
| `/lib/queries/api/profiles.ts`             | Profile API functions                        |
| `/app/(tabs)/profile.tsx`                  | Profile tab screen                           |
| `/app/profile/edit.tsx`                    | Edit profile screen                          |
| `/app/profile/_layout.tsx`                 | Profile stack layout                         |
| `/components/profile/Avatar.tsx`           | Avatar component (image + initials fallback) |
| `/components/profile/AvatarPicker.tsx`     | Image picker for avatar upload               |
| `/components/profile/ActivityCheckbox.tsx` | Activity selection checkbox                  |
| `/components/profile/SkillLevelPicker.tsx` | Skill level dropdown                         |
| `/components/ui/CharacterCounter.tsx`      | Bio character count display                  |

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

## Acceptance Criteria

- [ ] Profile screen shows avatar (image or initials), display name, bio, preferred activities, skill levels
- [ ] Can upload/remove avatar photo
- [ ] Can edit display name (2-50 chars, required)
- [ ] Can edit bio (max 500 chars, optional)
- [ ] Can set phone number and contact preference
- [ ] Can select preferred activities (checkboxes)
- [ ] Can set skill level for each preferred activity
- [ ] Sign out works and redirects to auth
- [ ] Profile tab appears in bottom navigation
- [ ] Form validation works correctly
- [ ] No TypeScript errors
