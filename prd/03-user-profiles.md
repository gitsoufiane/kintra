# PRD 03: User Profiles

## Overview

User profile management including viewing profile, editing profile information, uploading avatars, setting preferred activities, skill levels, and location.

---

## Prerequisites

- PRD 01 completed (database, types, storage)
- PRD 02 completed (authentication)

---

## User Stories

1. **As a user**, I want to view my profile to see my information
2. **As a user**, I want to edit my display name and bio
3. **As a user**, I want to upload a profile photo
4. **As a user**, I want to set my preferred activities
5. **As a user**, I want to set my skill level for each activity
6. **As a user**, I want to set my location (city/state)
7. **As a user**, I want to see my profile completion progress
8. **As a user**, I want to see how many games I've played

---

## Screens

### Profile Tab Screen

**File:** `/app/(tabs)/profile.tsx`

**Layout:**

```
┌─────────────────────────────┐
│  [Avatar Image]             │
│  Display Name          [Edit]│
│  "Bio text here..."         │
├─────────────────────────────┤
│  ┌─────┐ ┌─────┐ ┌─────┐   │
│  │  3  │ │  2  │ │ Jan │   │
│  │Games│ │Activ│ │ '25 │   │
│  └─────┘ └─────┘ └─────┘   │
├─────────────────────────────┤
│  Profile Completion   [75%] │
│  ▓▓▓▓▓▓▓▓░░░░               │
├─────────────────────────────┤
│  Activities                  │
│  🎳 Bowling (Intermediate)  │
│  🎾 Tennis (Beginner)       │
├─────────────────────────────┤
│  Location                    │
│  📍 San Francisco, CA       │
├─────────────────────────────┤
│  [Sign Out]                  │
└─────────────────────────────┘
```

**Features:**

- ProfileHeader: Avatar with initials fallback, display name, edit button
- ProfileStats: Games played, activities count, member since date
- ProfileCompletion: Progress bar (hides when 100%)
- ActivityBadgeList: Preferred activities with skill levels
- Location section: City, state with MapPin icon
- Sign out button (destructive)

---

### Edit Profile Screen

**File:** `/app/profile/edit.tsx`

**Layout:**

```
┌─────────────────────────────┐
│  ← Edit Profile       [Save]│
├─────────────────────────────┤
│       [Avatar Image]        │
│  [Change Photo] [Remove]    │
├─────────────────────────────┤
│  Display Name *             │
│  [____________________]     │
│                             │
│  Bio                        │
│  [____________________]     │
│  [____________________]     │
│                     125/500 │
├─────────────────────────────┤
│  Location                   │
│  City                       │
│  [____________________]     │
│  State                      │
│  [____________________]     │
├─────────────────────────────┤
│  Preferred Activities       │
│  [x] 🎳 Bowling             │
│  [x] 🎾 Tennis              │
│  [ ] 🏓 Pickleball          │
│  [ ] 🎱 Billiards           │
│  [ ] ♟️ Chess               │
│  [ ] 🥾 Hiking              │
├─────────────────────────────┤
│  Skill Levels               │
│  (for selected activities)  │
│                             │
│  Bowling                    │
│  ( ) Beginner               │
│  (●) Intermediate           │
│  ( ) Advanced               │
│                             │
│  Tennis                     │
│  (●) Beginner               │
│  ( ) Intermediate           │
│  ( ) Advanced               │
└─────────────────────────────┘
```

**Features:**

- Avatar section: Upload/delete with preview
- Display name: Required, 2-50 characters
- Bio: Optional, 500 character limit with counter
- Location: City and state inputs
- Activity checkboxes: Multi-select all 6 activities
- Skill level pickers: Per-activity radio buttons
- Header save button with loading/success states
- LoadingOverlay during save
- SuccessCheckmark animation on complete

---

## Components

| Component             | File                                            | Purpose                     |
| --------------------- | ----------------------------------------------- | --------------------------- |
| ProfileHeader         | `/components/profile/ProfileHeader.tsx`         | Avatar, name, edit button   |
| ProfileStats          | `/components/profile/ProfileStats.tsx`          | Stats cards row             |
| ProfileCompletion     | `/components/profile/ProfileCompletion.tsx`     | Completion progress bar     |
| ActivityBadgeList     | `/components/profile/ActivityBadgeList.tsx`     | Activity badges with skills |
| ProfileSkeleton       | `/components/profile/ProfileSkeleton.tsx`       | Loading skeleton            |
| AvatarPicker          | `/components/profile/AvatarPicker.tsx`          | Upload/delete avatar        |
| ActivityCheckboxGroup | `/components/profile/ActivityCheckboxGroup.tsx` | Activity multi-select       |
| SkillLevelPicker      | `/components/profile/SkillLevelPicker.tsx`      | Skill level radio group     |
| CharacterCounter      | `/components/profile/CharacterCounter.tsx`      | Bio character count         |
| LocationInput         | `/components/profile/LocationInput.tsx`         | City/state inputs           |
| SkillLevelList        | `/components/profile/SkillLevelList.tsx`        | Read-only skill display     |

---

## Data Layer

### Hooks

**File:** `/hooks/queries/useProfile.ts`

| Hook                            | Purpose                      |
| ------------------------------- | ---------------------------- |
| `useCurrentProfile()`           | Fetch current user's profile |
| `useCurrentProfileWithSkills()` | Profile with skill levels    |
| `useProfile(userId)`            | Fetch any user's profile     |
| `useProfileWithSkills(userId)`  | Any profile with skills      |
| `useUpdateProfile()`            | Update profile mutation      |
| `useUploadAvatar()`             | Upload avatar mutation       |
| `useDeleteAvatar()`             | Delete avatar mutation       |
| `useUpsertSkillLevels()`        | Update skill levels          |
| `useDeleteSkillLevels()`        | Remove skill levels          |
| `useGamesPlayedCount()`         | Count games played           |

### API Functions

**File:** `/lib/queries/api/profiles.ts`

```typescript
// Fetch with skill levels
async function fetchCurrentProfileWithSkills(): Promise<Profile>;

// Update profile fields
async function updateProfile(input: UpdateProfileInput): Promise<Profile>;

// Avatar management
async function uploadAvatar(asset: ImagePickerAsset): Promise<string>;
async function deleteAvatar(): Promise<void>;

// Skill levels
async function upsertSkillLevels(
  skills: UpsertSkillLevelInput[],
): Promise<ProfileSkillLevel[]>;
async function deleteSkillLevels(activityTypes: ActivityType[]): Promise<void>;

// Stats
async function fetchGamesPlayedCount(): Promise<number>;
```

---

## Validation Rules

**File:** `/lib/validation.ts`

```typescript
export const editProfileSchema = z.object({
  display_name: z
    .string()
    .min(2, "Display name must be at least 2 characters")
    .max(50, "Display name must be at most 50 characters"),
  bio: z
    .string()
    .max(500, "Bio must be at most 500 characters")
    .optional()
    .nullable(),
});
```

### Avatar Validation

- Max file size: 5MB
- Allowed types: image/jpeg, image/png, image/webp
- Max dimensions: 1024x1024 (resize if larger)

---

## Profile Completion Calculation

```typescript
function calculateCompletion(profile: Profile): number {
  let score = 0;
  const weights = {
    display_name: 20,
    avatar_url: 20,
    bio: 15,
    city: 10,
    state: 5,
    preferred_activities: 15,
    skill_levels: 15,
  };

  if (profile.display_name) score += weights.display_name;
  if (profile.avatar_url) score += weights.avatar_url;
  if (profile.bio) score += weights.bio;
  if (profile.city) score += weights.city;
  if (profile.state) score += weights.state;
  if (profile.preferred_activities?.length > 0)
    score += weights.preferred_activities;
  if (profile.skill_levels?.length > 0) score += weights.skill_levels;

  return score;
}
```

---

## Files Summary

### Create

| File                           | Purpose                   |
| ------------------------------ | ------------------------- |
| `/app/(tabs)/profile.tsx`      | Profile tab screen        |
| `/app/profile/_layout.tsx`     | Profile stack layout      |
| `/app/profile/edit.tsx`        | Edit profile screen       |
| `/hooks/queries/useProfile.ts` | Profile React Query hooks |
| `/lib/queries/api/profiles.ts` | Profile API functions     |
| `/components/profile/*.tsx`    | 11 profile components     |

### Modify

| File                      | Changes               |
| ------------------------- | --------------------- |
| `/app/(tabs)/_layout.tsx` | Add Profile tab       |
| `/lib/validation.ts`      | Add editProfileSchema |

---

## Dependencies

```bash
npx expo install expo-image-picker
```

---

## Acceptance Criteria

- [x] Profile screen shows avatar, name, bio
- [x] Profile stats display (games, activities, member since)
- [x] Profile completion indicator with progress bar
- [x] Activities displayed with skill levels
- [x] Location shows city and state
- [x] Edit button navigates to edit screen
- [x] Can upload/remove avatar photo
- [x] Can edit display name (2-50 chars)
- [x] Can edit bio (max 500 chars) with character counter
- [x] Can set city and state
- [x] Can select preferred activities (checkboxes)
- [x] Can set skill level per activity
- [x] Save shows loading state
- [x] Save shows success feedback
- [x] Sign out works correctly
- [x] No TypeScript errors
