# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

KINTRA is a cross-platform mobile application for finding players for local activities (bowling, tennis, pickleball, etc.). Built with Expo 54, React Native 0.81, and TypeScript. Uses Supabase for backend and targets iOS/Android with Hermes engine.

## Development Commands

```bash
# Start Expo development server
yarn start

# Run on platforms
yarn android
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
- Tab navigator: `app/(tabs)/_layout.tsx` (Discover, Create, My Games, Profile)
- Auth stack: `app/auth/_layout.tsx`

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

### Backend (Supabase)

- Client: `lib/supabase.ts` with AsyncStorage persistence
- Tables: `profiles`, `games`, `game_participants`, `profile_skill_levels`
- Storage: `avatars` bucket for profile pictures
- RPC functions: `increment_players`, `decrement_players`
- Environment variables: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_KEY`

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

```typescript
// types/index.ts
type ActivityType = 'bowling' | 'tennis' | 'pickleball' | 'billiards' | 'chess' | 'hiking';
type GameStatus = 'open' | 'full' | 'cancelled';
type ParticipantStatus = 'pending' | 'accepted' | 'rejected';
type SkillLevel = 'beginner' | 'intermediate' | 'advanced';
type ContactPreference = 'in_app' | 'phone' | 'both';

interface Profile { id, display_name, avatar_url, bio, phone_number, contact_preference, preferred_activities, created_at, updated_at }
interface ProfileSkillLevel { id, profile_id, activity_type, skill_level, created_at, updated_at }
interface Game { id, creator_id, activity_type, title, description, location_*, scheduled_at, max_players, current_players, status }
interface GameParticipant { id, game_id, participant_id, status, created_at }
```

### Styling (NativeWind/Tailwind)

- Use `className` prop with Tailwind classes
- Theme variables in `global.css`
- UI components in `components/ui/` (Button, Card, Text)

## Adding Features

**New screen:** Create file in `app/(tabs)/` or `app/[route]/`

**New server data:**

1. Add API function in `lib/queries/api/`
2. Add query key in `lib/queries/queryKeys.ts`
3. Create hook in `hooks/queries/`
4. Export from `hooks/queries/index.ts`

**Mutations with optimistic updates:** See `hooks/queries/useParticipants.ts` for pattern

## Path Aliases

`@/*` → Project root (e.g., `import { Button } from '@/components/ui'`)

## PRD Documents

Product requirements in `prd/` directory (00-overview through 06-game-details-join).
