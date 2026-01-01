# PRD 09: Settings & Account Management

## Overview

Settings and account management features including notification preferences, privacy settings, app information, and account deletion with proper data cleanup.

---

## Prerequisites

- PRD 02 completed (authentication)
- PRD 03 completed (user profile)
- PRD 08 completed (push notifications)

---

## User Stories

1. **As a user**, I want to access app settings from my profile
2. **As a user**, I want to control notification preferences
3. **As a user**, I want to view app version and information
4. **As a user**, I want to delete my account permanently
5. **As a user**, I want to sign out from the app

---

## Screens

### Settings Screen

**File:** `/app/settings/index.tsx`

**Layout:**

```
+-----------------------------+
|  < Settings                 |
+-----------------------------+
|  NOTIFICATIONS              |
|  +-------------------------+|
|  | Notification Settings > ||
|  +-------------------------+|
|  Manage in device settings  |
+-----------------------------+
|  ABOUT                      |
|  +-------------------------+|
|  | Version          1.0.0  ||
|  | Terms of Service     >  ||
|  | Privacy Policy       >  ||
|  +-------------------------+|
+-----------------------------+
|  ACCOUNT                    |
|  +-------------------------+|
|  | Delete Account       >  ||
|  +-------------------------+|
+-----------------------------+
```

**Features:**

- Link to iOS notification settings (opens app-settings:)
- App version display from expo-constants
- Legal links (Terms, Privacy)
- Delete account option with confirmation

---

## Current Implementation

### Sign Out

Accessible from Profile tab screen.

**Location:** `/app/(tabs)/profile.tsx`

```typescript
const { signOut } = useAuthStore();

<Button variant="outline" onPress={signOut}>
  <LogOut size={18} color="#dc2626" />
  <ButtonText className="text-destructive">Sign Out</ButtonText>
</Button>
```

### Settings Navigation

Settings button on profile screen navigates to settings stack.

```typescript
<Button variant="outline" onPress={() => router.push("/settings")}>
  <Settings size={18} color="#3b82f6" />
  <ButtonText className="text-primary">Settings</ButtonText>
</Button>
```

---

## Components

### SettingsRow

**File:** `/components/settings/SettingsRow.tsx`

Navigation row for settings list.

**Props:**

```typescript
interface SettingsRowProps {
  icon?: React.ReactNode;
  label: string;
  value?: string;
  onPress?: () => void;
  showChevron?: boolean;
  rightElement?: React.ReactNode;
  destructive?: boolean;
  className?: string;
}
```

### SettingsToggle

**File:** `/components/settings/SettingsToggle.tsx`

Toggle switch for boolean settings.

**Props:**

```typescript
interface SettingsToggleProps {
  icon?: React.ReactNode;
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  className?: string;
}
```

### DeleteAccountModal

**File:** `/components/settings/DeleteAccountModal.tsx`

Confirmation modal for account deletion with text verification.

**Props:**

```typescript
interface DeleteAccountModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}
```

**Features:**

- Warning icon and destructive styling
- Warning text explaining permanent deletion
- Text input requiring user to type "DELETE"
- Cancel and Delete buttons
- Loading state during deletion

---

## Delete Account Flow

### Sequence Diagram

```mermaid
sequenceDiagram
    actor User
    participant Modal as Delete Modal
    participant API as Supabase API
    participant DB as Database
    participant Store as Auth Store

    User->>Modal: Type "DELETE"
    User->>Modal: Tap "Delete Account"
    Modal->>API: deleteAccount()

    Note over DB: Cascade Deletion

    API->>DB: DELETE games (created)
    API->>DB: DELETE game_participants
    API->>DB: DELETE profile_skill_levels
    API->>DB: DELETE push_tokens

    API-->>Modal: Account deleted
    Modal->>Store: signOut()
    Store->>User: Redirect to sign-in
```

### Data Deleted

When a user deletes their account:

| Table                  | What's Deleted            |
| ---------------------- | ------------------------- |
| `games`                | All games created by user |
| `game_participants`    | All participation records |
| `profile_skill_levels` | All skill level entries   |
| `push_tokens`          | All registered devices    |
| `profiles`             | User profile              |

### API Function

**File:** `/lib/queries/api/account.ts`

```typescript
async function deleteAccount(): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Delete user's games
  await supabase.from("games").delete().eq("creator_id", user.id);

  // Delete participations in other games
  await supabase.from("game_participants").delete().eq("user_id", user.id);

  // Delete skill levels
  await supabase
    .from("profile_skill_levels")
    .delete()
    .eq("profile_id", user.id);

  // Delete push tokens
  await supabase.from("push_tokens").delete().eq("user_id", user.id);

  // Delete profile
  await supabase.from("profiles").delete().eq("id", user.id);
}
```

---

## Navigation

### Settings Stack Layout

**File:** `/app/settings/_layout.tsx`

```typescript
import { Stack, useRouter } from "expo-router";
import { Pressable } from "react-native";
import { ChevronLeft } from "lucide-react-native";

export default function SettingsLayout() {
  const router = useRouter();

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerLeft: () => (
          <Pressable onPress={() => router.back()} className="p-2">
            <ChevronLeft size={24} className="text-foreground" />
          </Pressable>
        ),
      }}
    />
  );
}
```

---

## Files Summary

| File                                          | Purpose                   | Status |
| --------------------------------------------- | ------------------------- | ------ |
| `/app/settings/_layout.tsx`                   | Settings stack navigator  | Done   |
| `/app/settings/index.tsx`                     | Main settings screen      | Done   |
| `/app/settings/terms.tsx`                     | Terms of Service page     | Done   |
| `/app/settings/privacy.tsx`                   | Privacy Policy page       | Done   |
| `/components/settings/SettingsRow.tsx`        | Settings navigation item  | Done   |
| `/components/settings/SettingsToggle.tsx`     | Settings toggle switch    | Done   |
| `/components/settings/DeleteAccountModal.tsx` | Delete confirmation modal | Done   |
| `/components/settings/index.ts`               | Component exports         | Done   |
| `/lib/queries/api/account.ts`                 | Account management API    | Done   |
| `/hooks/queries/useAccount.ts`                | Account management hooks  | Done   |

---

## MVP Scope

For MVP, the following are implemented:

- [x] Settings screen with sections
- [x] Link to iOS notification settings
- [x] Terms of Service page
- [x] Privacy Policy page
- [x] Delete account flow with confirmation
- [x] App version display
- [x] Settings navigation from profile

### Post-MVP Enhancements

The following can be added after MVP:

- In-app notification toggles with database persistence
- Add email notification preferences
- Theme preference (light/dark/system)
- Language preference
- Distance unit preference (km/miles)
- Profile visibility settings

---

## Acceptance Criteria

### Sign Out

- [x] Sign out button on profile screen
- [x] Sign out clears session
- [x] Sign out redirects to sign-in
- [x] Push token deleted on sign out

### Settings Screen

- [x] Settings accessible from profile
- [x] Link to iOS notification settings
- [x] App version displayed
- [x] Terms of Service link works
- [x] Privacy Policy link works
- [x] Delete account option present

### Delete Account

- [x] Confirmation modal appears
- [x] User must type "DELETE" to confirm
- [x] Loading state during deletion
- [x] All user data deleted on confirmation
- [x] User signed out after deletion

### No TypeScript Errors

- [x] Settings screens compile without errors
- [x] Components properly typed
