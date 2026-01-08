# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

KINTRA is a mobile application for finding players for local activities (bowling, tennis, pickleball, etc.). Built with Expo 54, React Native 0.81, and TypeScript. Uses Supabase for backend and targets iOS with Hermes engine.

## Development Commands

```bash
# Start Expo development server
yarn start

# Run on platforms
yarn ios
yarn web

# Code quality
yarn lint
yarn format
yarn format:check

# iOS setup (after yarn install)
cd ios && pod install && cd ..
```

## Architecture

### Entry & Navigation (Expo Router)

- Entry: `expo-router/entry` → `app/_layout.tsx`
- Auth-based routing: redirects to `/auth/sign-in` when unauthenticated
- Tab navigator: `app/(tabs)/_layout.tsx` (Discover, My Hangouts, Profile)
- Auth stack: `app/auth/_layout.tsx`
- Route groups: `app/profile/`, `app/hangout/`, `app/settings/` for detail screens

### State Management (Two-Layer Pattern)

**Client State (Zustand):**

- `stores/authStore.ts` → Auth session, user object, `signIn()`, `signUp()`, `signOut()`
- Used for: UI state, form values, auth session

**Server State (TanStack React Query v5):**

- `hooks/queries/` → Custom hooks with caching and optimistic updates
- `lib/queries/api/` → API functions that call Supabase
- `lib/queries/queryKeys.ts` → Query key factory for cache management

Key hooks:

- `useGames()`, `useCreateGame()` - Game discovery and creation
- `useGameDetails()`, `useCancelGame()` - Single game operations
- `useMyCreatedGames()`, `useJoinedGames()` - User's games
- `useJoinGame()`, `useLeaveGame()`, `useAcceptRequest()`, `useRejectRequest()` - Participation with optimistic updates
- `useCurrentProfile()`, `useUpdateProfile()` - Profile management
- `useDeleteAccount()` - Account deletion

### Backend (Supabase)

- Client: `lib/supabase.ts` with AsyncStorage persistence
- Tables: `profiles`, `games`, `game_participants`, `profile_skill_levels`, `push_tokens`
- Storage: `avatars` bucket for profile pictures
- RPC functions: `increment_players`, `decrement_players` (atomic player count updates)
- Environment variables: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_KEY`

### React Query Configuration

Default settings in `lib/queryClient.ts`:

- Stale time: 30 seconds
- Cache time (gcTime): 5 minutes
- Retry: 2 attempts with exponential backoff
- App state focus manager refetches stale queries when app foregrounds

## Supabase Database Management

**IMPORTANT: Always use Supabase MCP for any database operations.** The MCP server is configured in `.mcp.json` and provides direct SQL access.

### Using Supabase MCP (Preferred)

For any Supabase-related task (queries, schema changes, data inspection), use the Supabase MCP tools:

- **Run SQL queries** directly via MCP
- **Inspect tables** and data
- **Create/modify tables** with SQL
- **Debug RLS policies**

Example prompts when MCP is active:

- "Show me all games with status 'open'"
- "List all columns in the profiles table"
- "Insert a test user into profiles"
- "Check RLS policies on game_participants"

### Using CLI (Fallback)

If MCP is unavailable, use CLI migrations:

```bash
# Create new migration
yarn db:new <migration_name>

# Push to remote
yarn db:push

# Generate TypeScript types
yarn db:types

# See changes
yarn db:diff
```

### Migration Files

Located in `supabase/migrations/`. Each migration is a SQL file with timestamp prefix.

### Domain Types

All domain types in `types/index.ts`:

- `ActivityType`: bowling, tennis, pickleball, billiards, chess, hiking
- `GameStatus`: open, full, cancelled, completed
- `ParticipantStatus`: pending, accepted, rejected
- `SkillLevel`: beginner, intermediate, advanced

Interfaces: `Profile`, `ProfileSkillLevel`, `Game`, `GameParticipant`, `CreateGameInput`, `UpdateProfileInput`, `UpsertSkillLevelInput`

### Form Validation

Uses react-hook-form + zod. Schemas typically colocated with forms or in feature directories.

### Styling (NativeWind/Tailwind)

- Use `className` prop with Tailwind classes
- Theme variables in `global.css` (HSL-based, light mode forced)
- UI components in `components/ui/`: Avatar, Badge, Button, Card, Checkbox, DatePicker, FAB, Input, Label, LoadingOverlay, RadioGroup, Section, SegmentedControl, Select, Separator, StatCard, SuccessCheckmark, Text, Textarea

## Adding Features

**New screen:** Create file in `app/(tabs)/` or `app/[route]/`

**New server data:**

1. Add API function in `lib/queries/api/`
2. Add query key in `lib/queries/queryKeys.ts` (use hierarchical array pattern)
3. Create hook in `hooks/queries/`
4. Export from `hooks/queries/index.ts`

**Query key pattern:** Keys use arrays for granular cache invalidation:

```typescript
games: {
  all: ["games"] as const,
  lists: () => [...queryKeys.games.all, "list"] as const,
  detail: (id: string) => [...queryKeys.games.all, "detail", id] as const,
}
```

**Mutations with optimistic updates:** See `hooks/queries/useParticipants.ts` for pattern

**Form validation:** Add Zod schema in `lib/validation.ts`, use with react-hook-form's `zodResolver`

## Key Utilities

- `lib/constants.ts` → Activity types with emojis/labels, skill levels, limits (max players, bio length, avatar size)
- `lib/location.ts` → Haversine distance calculation for proximity-based game filtering
- `lib/date.ts` → Date formatting utilities
- `lib/utils.ts` → `cn()` function for merging Tailwind classes
- `lib/gameStatus.ts` → Game status helper functions

## Path Aliases

`@/*` → Project root (e.g., `import { Button } from '@/components/ui'`)

## PRD Documents

Product requirements in `prd/` directory:

- `00-overview.md` - Vision, tech stack, architecture
- `01-database-foundation.md` - Schema and RLS policies
- `02-authentication.md` - Auth flow
- `03-user-profiles.md` - Profile management
- `04-game-creation.md` - Creating hangouts
- `05-game-discovery.md` - Browsing games
- `06-my-hangouts.md` - User's games and requests
- `07-game-details.md` - Single game view
- `08-push-notifications.md` - Notification system
- `09-settings-account.md` - Settings and account management
- `10-people-discovery.md` - Finding other users

## Ralph Loop Mode

When running in Ralph loop mode (`./ralph.sh <iterations>`):

1. Read `@PRD.md` and `@progress.txt` to understand current state
2. Pick ONE unchecked task from PRD.md (highest priority)
3. Implement the feature completely
4. Run feedback loops:
   - `yarn lint` - fix any linting errors
   - `yarn tsc --noEmit` - fix any TypeScript errors
5. Append what you did to `progress.txt`
6. Make a git commit with descriptive message
7. If ALL tasks in PRD.md are complete, output `<promise>COMPLETE</promise>`

**Important:** Only work on ONE feature per iteration. Do not skip feedback loops.
