# PRD 02: Authentication

## Overview

Email/password authentication using Supabase Auth. Includes sign in, sign up, email verification, session persistence, and auth-based routing.

---

## Prerequisites

- PRD 01 completed (database, profile auto-creation trigger)

---

## User Stories

1. **As a new user**, I want to create an account so I can use the app
2. **As a returning user**, I want to sign in to access my profile
3. **As a user**, I want my session to persist so I don't have to sign in every time
4. **As a user**, I want to be redirected appropriately based on my auth state

---

## Screens

### Sign In Screen

**File:** `/app/auth/sign-in.tsx`

**Layout:**

```
┌─────────────────────────────┐
│                             │
│         [App Icon]          │
│                             │
│         Sign In             │
│                             │
│  Email                      │
│  [_______________________]  │
│                             │
│  Password                   │
│  [_______________________]  │
│                             │
│  [      Sign In          ]  │
│                             │
│  Don't have an account?     │
│  Sign Up                    │
│                             │
└─────────────────────────────┘
```

**Features:**

- App icon displayed at top
- Email input with validation
- Password input (secure text entry)
- Sign In button (primary)
- Link to Sign Up screen
- Error display for failed attempts
- Loading state during auth

---

### Sign Up Screen

**File:** `/app/auth/sign-up.tsx`

**Layout:**

```
┌─────────────────────────────┐
│                             │
│         [App Icon]          │
│                             │
│        Create Account       │
│                             │
│  Email                      │
│  [_______________________]  │
│                             │
│  Password                   │
│  [_______________________]  │
│                             │
│  Confirm Password           │
│  [_______________________]  │
│                             │
│  [     Create Account    ]  │
│                             │
│  Already have an account?   │
│  Sign In                    │
│                             │
└─────────────────────────────┘
```

**Features:**

- App icon displayed at top
- Email input with validation
- Password input with 6+ character requirement
- Confirm password with match validation
- Create Account button (primary)
- Link to Sign In screen
- Email verification alert on success
- Error display for failed attempts

---

## Components

| Component  | File                    | Purpose                          |
| ---------- | ----------------------- | -------------------------------- |
| AuthLayout | `/app/auth/_layout.tsx` | Stack navigator for auth screens |

---

## Data Layer

### Auth Store (Zustand)

**File:** `/stores/authStore.ts`

```typescript
interface AuthState {
  session: Session | null;
  user: User | null;
  initialized: boolean;
  signIn: (
    email: string,
    password: string,
  ) => Promise<{ error: AuthError | null }>;
  signUp: (
    email: string,
    password: string,
  ) => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<void>;
  initialize: () => void;
}
```

**Methods:**

- `signIn(email, password)` - Authenticate with Supabase
- `signUp(email, password)` - Create new account
- `signOut()` - Clear session, delete push token, clear React Query cache
- `initialize()` - Load session from storage, set up auth state listener

**Persistence:**

- Session stored in AsyncStorage via Supabase client config
- Auth state listener syncs session changes

---

### Supabase Client

**File:** `/lib/supabase.ts`

```typescript
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_KEY!,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);
```

---

## Validation Rules

**File:** `/lib/validation.ts`

```typescript
import { z } from "zod";

export const signInSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signUpSchema = z
  .object({
    email: z.string().email("Please enter a valid email"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });
```

---

## Navigation & Routing

### Root Layout

**File:** `/app/_layout.tsx`

```typescript
export default function RootLayout() {
  const { user, initialized } = useAuthStore();

  useEffect(() => {
    if (initialized) {
      if (user) {
        router.replace("/(tabs)");
      } else {
        router.replace("/auth/sign-in");
      }
    }
  }, [user, initialized]);

  return (
    <QueryProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="auth" />
        {/* ... other screens */}
      </Stack>
    </QueryProvider>
  );
}
```

**Behavior:**

- Wait for `initialized` before routing
- Authenticated → Tab navigator
- Unauthenticated → Auth stack
- Forces light mode via `Appearance.setColorScheme("light")`

### Auth Layout

**File:** `/app/auth/_layout.tsx`

```typescript
export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="sign-up" />
    </Stack>
  );
}
```

---

## Auth Flow Diagram

```mermaid
flowchart TD
    A[App Launch] --> B{Session exists?}
    B -->|Yes| C[Load Profile]
    B -->|No| D[Sign In Screen]

    D --> E{Action?}
    E -->|Sign In| F[Enter Credentials]
    E -->|Sign Up| G[Sign Up Screen]

    F --> H{Valid?}
    H -->|Yes| I[Supabase Auth]
    H -->|No| J[Show Error]
    J --> F

    G --> K[Enter Details]
    K --> L{Valid?}
    L -->|Yes| M[Create Account]
    L -->|No| N[Show Error]
    N --> K

    I -->|Success| C
    I -->|Fail| J
    M -->|Success| O[Email Verification Alert]
    M -->|Fail| N

    O --> D
    C --> P[Navigate to Discover]
```

---

## Sign Out Flow

```mermaid
sequenceDiagram
    actor User
    participant Profile as Profile Screen
    participant Store as Auth Store
    participant API as Supabase
    participant Cache as Query Cache

    User->>Profile: Tap Sign Out
    Profile->>Store: signOut()
    Store->>API: Get push token
    Store->>API: Delete push token
    Store->>API: auth.signOut()
    Store->>Cache: Clear all queries
    Store->>Store: Clear session/user
    Store-->>Profile: Session cleared
    Profile->>User: Redirect to Sign In
```

---

## Files Summary

### Create

| File                    | Purpose                       |
| ----------------------- | ----------------------------- |
| `/app/auth/_layout.tsx` | Auth stack navigator          |
| `/app/auth/sign-in.tsx` | Sign in screen                |
| `/app/auth/sign-up.tsx` | Sign up screen                |
| `/stores/authStore.ts`  | Auth state management         |
| `/lib/supabase.ts`      | Supabase client configuration |

### Modify

| File                 | Changes                |
| -------------------- | ---------------------- |
| `/app/_layout.tsx`   | Add auth-based routing |
| `/lib/validation.ts` | Add auth schemas       |

---

## Dependencies

```bash
npx expo install @supabase/supabase-js @react-native-async-storage/async-storage
```

---

## Acceptance Criteria

- [x] Sign In screen with email/password form
- [x] Sign Up screen with password confirmation
- [x] Form validation with inline error messages
- [x] Loading states during authentication
- [x] Error handling for failed auth attempts
- [x] Session persistence across app restarts
- [x] Auto-redirect based on auth state
- [x] Sign out clears session and cache
- [x] Email verification alert on signup
- [x] Profile auto-created on signup (via database trigger)
- [x] No TypeScript errors
