# PRD 02: User Profiles

## Overview
Implement user profile management - viewing and editing profile information including display name, avatar, and preferred sports.

## Prerequisites
- PRD 01 completed (database tables, types, constants)

---

## User Stories

1. **As a user**, I want to see my profile so I can verify my information
2. **As a user**, I want to edit my display name so others can identify me
3. **As a user**, I want to upload a profile picture so I'm recognizable
4. **As a user**, I want to select my preferred sports so I get relevant game recommendations
5. **As a user**, I want to sign out from my account

---

## Deliverables

### 1. Profile Store

**File: `/stores/profileStore.ts`**

```typescript
interface ProfileState {
  profile: Profile | null;
  loading: boolean;
  error: string | null;

  // Actions
  fetchProfile: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
  uploadAvatar: (uri: string) => Promise<string>;
  updateLocation: (lat: number, lng: number) => Promise<void>;
}
```

**Features:**
- Fetch current user's profile from Supabase
- Update profile fields (display_name, sports)
- Upload avatar to Supabase Storage, get public URL
- Update user location coordinates
- Error handling with user-friendly messages

---

### 2. Profile Screen

**File: `/app/(tabs)/profile.tsx`**

**Layout:**
```
┌─────────────────────────────┐
│      [Avatar - tappable]     │
│         Display Name         │
│                              │
├─────────────────────────────┤
│  Edit Profile               >│
├─────────────────────────────┤
│  My Sports                   │
│  [Football] [Tennis] [+Add]  │
├─────────────────────────────┤
│  Settings                   >│
├─────────────────────────────┤
│  [Sign Out]                  │
└─────────────────────────────┘
```

**Features:**
- Display avatar (or placeholder)
- Display name
- List of selected sports as chips
- Navigation to edit profile
- Sign out button

---

### 3. Edit Profile Screen

**File: `/app/profile/edit.tsx`**

**Layout:**
```
┌─────────────────────────────┐
│  ←  Edit Profile      [Save]│
├─────────────────────────────┤
│      [Avatar - tappable]     │
│      Change Photo            │
├─────────────────────────────┤
│  Display Name                │
│  ┌─────────────────────────┐│
│  │ John Doe                ││
│  └─────────────────────────┘│
├─────────────────────────────┤
│  Preferred Sports            │
│  ○ Football    ● Basketball  │
│  ○ Volleyball  ○ Tennis      │
│  ○ Padel                     │
└─────────────────────────────┘
```

**Features:**
- Tap avatar to open image picker
- Text input for display name
- Multi-select checkboxes for sports
- Save button validates and updates profile
- Cancel/back navigates without saving

---

### 4. Components

**File: `/components/profile/Avatar.tsx`**
```typescript
interface AvatarProps {
  url: string | null;
  size?: 'sm' | 'md' | 'lg';
  onPress?: () => void;
  editable?: boolean;
}
```
- Displays avatar image or placeholder initials
- Shows camera icon overlay when editable
- Sizes: sm (40px), md (80px), lg (120px)

**File: `/components/profile/SportChip.tsx`**
```typescript
interface SportChipProps {
  sport: SportType;
  selected?: boolean;
  onPress?: () => void;
}
```
- Displays sport name with icon
- Selected state styling
- Tappable for selection

---

### 5. Update Navigation

**File: `/app/(tabs)/_layout.tsx`**
- Add Profile tab with User icon
- Position as last tab

**File: `/app/_layout.tsx`**
- Add `profile/edit` screen to stack

---

## UI Specifications

### Avatar Placeholder
- Circle with user's initials (first letter of display name)
- Background color based on name hash
- Lucide icon `User` as fallback

### Colors
- Selected sport chip: Black background, white text
- Unselected sport chip: Gray border, black text
- Sign out button: Red/destructive variant

---

## Technical Notes

### Avatar Upload Flow
1. User taps avatar
2. Open `expo-image-picker`
3. User selects/takes photo
4. Compress image (max 500x500)
5. Upload to Supabase Storage bucket `avatars`
6. Get public URL
7. Update profile with new `avatar_url`

### Supabase Storage Setup
```sql
-- Create avatars bucket (do this in Supabase Dashboard)
-- Storage > New Bucket > "avatars" > Public bucket
```

---

## Files to Create

| File | Purpose |
|------|---------|
| `/stores/profileStore.ts` | Profile state management |
| `/app/(tabs)/profile.tsx` | Profile tab screen |
| `/app/profile/edit.tsx` | Edit profile screen |
| `/app/profile/_layout.tsx` | Profile stack layout |
| `/components/profile/Avatar.tsx` | Avatar component |
| `/components/profile/SportChip.tsx` | Sport selection chip |

## Files to Modify

| File | Changes |
|------|---------|
| `/app/(tabs)/_layout.tsx` | Add Profile tab |
| `/app/_layout.tsx` | Add profile stack routes |

---

## Acceptance Criteria

- [ ] Profile screen shows current user info
- [ ] Can edit display name and save
- [ ] Can select/deselect preferred sports
- [ ] Can upload new avatar photo
- [ ] Avatar displays correctly (or placeholder)
- [ ] Sign out works and redirects to auth
- [ ] Profile tab appears in bottom navigation
- [ ] No crashes or TypeScript errors
