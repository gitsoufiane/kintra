# PRD 01: Database Foundation

## Overview

Set up Supabase database tables and TypeScript types for the MVP.

## Prerequisites

- Supabase project created
- `.env` file has `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`

---

## Database Schema

### 1. `profiles` table

```sql
-- Create profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  phone_number TEXT,
  contact_preference TEXT DEFAULT 'in_app',
  preferred_activities TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Profiles are viewable by everyone"
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', 'Player'));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

**Profile Columns:**

| Column                 | Type        | Constraints             | Description                                                 |
| ---------------------- | ----------- | ----------------------- | ----------------------------------------------------------- |
| `id`                   | UUID        | PK, FK to auth.users    | User ID                                                     |
| `display_name`         | TEXT        | NOT NULL                | User's display name                                         |
| `avatar_url`           | TEXT        | nullable                | Supabase Storage URL for profile picture                    |
| `bio`                  | TEXT        | nullable, max 500 chars | User bio/description                                        |
| `phone_number`         | TEXT        | nullable                | Contact phone number                                        |
| `contact_preference`   | TEXT        | default 'in_app'        | How user prefers to be contacted: 'in_app', 'phone', 'both' |
| `preferred_activities` | TEXT[]      | default '{}'            | Array of ActivityType values                                |
| `created_at`           | TIMESTAMPTZ | default NOW()           | Profile creation timestamp                                  |
| `updated_at`           | TIMESTAMPTZ | default NOW()           | Last updated timestamp                                      |

### 2. `games` table

```sql
-- Create games table
CREATE TABLE games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  location_name TEXT NOT NULL,
  location_lat DOUBLE PRECISION NOT NULL,
  location_lng DOUBLE PRECISION NOT NULL,
  scheduled_at TIMESTAMPTZ NOT NULL,
  max_players INTEGER NOT NULL DEFAULT 2,
  current_players INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE games ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Games are viewable by everyone"
  ON games FOR SELECT USING (true);

CREATE POLICY "Users can create games"
  ON games FOR INSERT WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can update their games"
  ON games FOR UPDATE USING (auth.uid() = creator_id);

CREATE POLICY "Creators can delete their games"
  ON games FOR DELETE USING (auth.uid() = creator_id);

-- Indexes
CREATE INDEX games_activity_type_idx ON games (activity_type);
CREATE INDEX games_scheduled_at_idx ON games (scheduled_at);
CREATE INDEX games_status_idx ON games (status);
CREATE INDEX games_creator_id_idx ON games (creator_id);
```

### 3. `game_participants` table

```sql
-- Create game_participants table
CREATE TABLE game_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  participant_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(game_id, participant_id)
);

-- Enable RLS
ALTER TABLE game_participants ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Participants are viewable by everyone"
  ON game_participants FOR SELECT USING (true);

CREATE POLICY "Users can request to join games (not their own)"
  ON game_participants FOR INSERT WITH CHECK (
    auth.uid() = participant_id
    AND NOT EXISTS (
      SELECT 1 FROM games WHERE games.id = game_id AND games.creator_id = auth.uid()
    )
  );

CREATE POLICY "Game creators can update participant status"
  ON game_participants FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM games WHERE games.id = game_participants.game_id AND games.creator_id = auth.uid()
    )
  );

CREATE POLICY "Users can cancel their own requests"
  ON game_participants FOR DELETE USING (auth.uid() = participant_id);

-- Indexes
CREATE INDEX game_participants_game_id_idx ON game_participants (game_id);
CREATE INDEX game_participants_participant_id_idx ON game_participants (participant_id);
CREATE INDEX game_participants_status_idx ON game_participants (status);
```

### 4. `profile_skill_levels` table

```sql
-- Create profile_skill_levels table
CREATE TABLE profile_skill_levels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  skill_level TEXT NOT NULL DEFAULT 'beginner',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(profile_id, activity_type)
);

-- Enable RLS
ALTER TABLE profile_skill_levels ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Skill levels are viewable by everyone"
  ON profile_skill_levels FOR SELECT USING (true);

CREATE POLICY "Users can insert own skill levels"
  ON profile_skill_levels FOR INSERT WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Users can update own skill levels"
  ON profile_skill_levels FOR UPDATE USING (auth.uid() = profile_id);

CREATE POLICY "Users can delete own skill levels"
  ON profile_skill_levels FOR DELETE USING (auth.uid() = profile_id);

-- Index for efficient lookups
CREATE INDEX profile_skill_levels_profile_id_idx ON profile_skill_levels (profile_id);
```

**Skill Level Values:** `'beginner' | 'intermediate' | 'advanced'`

### 5. Player Count Helper Functions

```sql
-- increment_players: Atomically increment player count + auto-set 'full' status
CREATE OR REPLACE FUNCTION public.increment_players(game_id UUID)
RETURNS games
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  updated_game games;
BEGIN
  UPDATE games
  SET
    current_players = current_players + 1,
    status = CASE
      WHEN current_players + 1 >= max_players THEN 'full'::text
      ELSE status
    END,
    updated_at = NOW()
  WHERE id = game_id
    AND current_players < max_players
    AND status = 'open'
  RETURNING * INTO updated_game;

  IF updated_game IS NULL THEN
    RAISE EXCEPTION 'Game is full or not available for joining';
  END IF;

  RETURN updated_game;
END;
$$;

-- decrement_players: Atomically decrement player count + auto-set 'open' status
CREATE OR REPLACE FUNCTION public.decrement_players(game_id UUID)
RETURNS games
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  updated_game games;
BEGIN
  UPDATE games
  SET
    current_players = GREATEST(current_players - 1, 1),
    status = CASE
      WHEN status = 'full' THEN 'open'::text
      ELSE status
    END,
    updated_at = NOW()
  WHERE id = game_id
    AND current_players > 1
  RETURNING * INTO updated_game;

  RETURN updated_game;
END;
$$;

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION public.increment_players(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.decrement_players(UUID) TO authenticated;
```

**Usage:** Called via Supabase RPC when accepting/rejecting join requests.

---

## Supabase Storage

### Avatar Storage Bucket

```sql
-- Create avatars bucket (via Supabase Dashboard or SQL)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp']
);

-- Storage RLS Policies
CREATE POLICY "Avatar images are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update own avatar"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete own avatar"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
```

**File Naming Convention:** `avatars/{user_id}/avatar.{ext}`

Example: `avatars/550e8400-e29b-41d4-a716-446655440000/avatar.jpg`

---

## Supabase Setup Steps

### Step 1: Open SQL Editor

1. Go to [supabase.com](https://supabase.com) and open your project
2. Click **SQL Editor** in the left sidebar
3. Click **New Query**

### Step 2: Create Tables

1. Copy the SQL for `profiles` table above
2. Paste into the query editor
3. Click **Run**
4. Repeat for `games` and `game_participants` tables

### Step 3: Verify Tables

1. Go to **Table Editor** in the left sidebar
2. Confirm you see: `profiles`, `games`, `game_participants`
3. Click each table to verify columns match the schema

### Step 4: Test Profile Auto-Creation

1. Go to **Authentication** → **Users**
2. Click **Add User** → **Create New User**
3. Enter test email/password
4. Go to **Table Editor** → `profiles`
5. Verify a new profile row was created automatically

---

## TypeScript Types

**File: `/types/index.ts`**

```typescript
export type ActivityType =
  | "bowling"
  | "tennis"
  | "pickleball"
  | "billiards"
  | "chess"
  | "hiking";

export type GameStatus = "open" | "full" | "cancelled";

export type ParticipantStatus = "pending" | "accepted" | "rejected";

export type SkillLevel = "beginner" | "intermediate" | "advanced";

export type ContactPreference = "in_app" | "phone" | "both";

export interface Profile {
  id: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  phone_number: string | null;
  contact_preference: ContactPreference;
  preferred_activities: ActivityType[];
  created_at: string;
  updated_at: string;
  // Joined data
  skill_levels?: ProfileSkillLevel[];
}

export interface ProfileSkillLevel {
  id: string;
  profile_id: string;
  activity_type: ActivityType;
  skill_level: SkillLevel;
  created_at: string;
  updated_at: string;
}

export interface UpdateProfileInput {
  display_name?: string;
  avatar_url?: string | null;
  bio?: string | null;
  phone_number?: string | null;
  contact_preference?: ContactPreference;
  preferred_activities?: ActivityType[];
}

export interface UpsertSkillLevelInput {
  activity_type: ActivityType;
  skill_level: SkillLevel;
}

export interface Game {
  id: string;
  creator_id: string;
  activity_type: ActivityType;
  title: string;
  description: string | null;
  location_name: string;
  location_lat: number;
  location_lng: number;
  scheduled_at: string;
  max_players: number;
  current_players: number;
  status: GameStatus;
  created_at: string;
  updated_at: string;
  // Joined data
  creator?: Profile;
}

export interface GameParticipant {
  id: string;
  game_id: string;
  participant_id: string;
  status: ParticipantStatus;
  created_at: string;
  // Joined data
  participant?: Profile;
  game?: Game;
}

export interface CreateGameInput {
  activity_type: ActivityType;
  title: string;
  description?: string;
  location_name: string;
  location_lat: number;
  location_lng: number;
  scheduled_at: string;
  max_players: number;
}
```

---

## Constants

**File: `/lib/constants.ts`**

```typescript
import { ActivityType, SkillLevel, ContactPreference } from "@/types";

export const ACTIVITIES: {
  type: ActivityType;
  label: string;
  emoji: string;
}[] = [
  { type: "bowling", label: "Bowling", emoji: "🎳" },
  { type: "tennis", label: "Tennis", emoji: "🎾" },
  { type: "pickleball", label: "Pickleball", emoji: "🏓" },
  { type: "billiards", label: "Billiards", emoji: "🎱" },
  { type: "chess", label: "Chess", emoji: "♟️" },
  { type: "hiking", label: "Hiking", emoji: "🥾" },
];

export const SKILL_LEVELS: {
  value: SkillLevel;
  label: string;
  description: string;
}[] = [
  { value: "beginner", label: "Beginner", description: "New to the activity" },
  {
    value: "intermediate",
    label: "Intermediate",
    description: "Some experience",
  },
  { value: "advanced", label: "Advanced", description: "Highly skilled" },
];

export const CONTACT_PREFERENCES: {
  value: ContactPreference;
  label: string;
}[] = [
  { value: "in_app", label: "In-app only" },
  { value: "phone", label: "Phone" },
  { value: "both", label: "Both" },
];

export const DEFAULT_MAX_PLAYERS = 2;
export const BIO_MAX_LENGTH = 500;
export const AVATAR_MAX_SIZE = 5 * 1024 * 1024; // 5MB
export const AVATAR_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
```

---

## Location Utilities

**File: `/lib/location.ts`**

```typescript
// Calculate distance between two coordinates (Haversine formula)
export function getDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1)} km`;
}
```

---

## Files to Create

| File                | Purpose                        |
| ------------------- | ------------------------------ |
| `/types/index.ts`   | TypeScript type definitions    |
| `/lib/constants.ts` | Activity types and defaults    |
| `/lib/location.ts`  | Distance calculation utilities |

---

## Acceptance Criteria

- [x] All 4 tables created in Supabase with RLS enabled (`profiles`, `games`, `game_participants`, `profile_skill_levels`)
- [x] Profile auto-created when user signs up (`handle_new_user` trigger on `auth.users`)
- [x] Users cannot join their own games (RLS enforced via INSERT policy)
- [x] Avatars storage bucket created with proper RLS policies (SELECT, INSERT, UPDATE, DELETE)
- [x] RPC functions created for atomic player count management (`increment_players`, `decrement_players`)
- [x] All optimization indexes created on `games` and `game_participants`
- [x] Types file exports all interfaces including `Profile`, `ProfileSkillLevel`, `UpdateProfileInput`, `UpsertSkillLevelInput`
- [x] Types file exports `SkillLevel` and `ContactPreference` types
- [x] Constants file has activities list, skill levels, and contact preferences
- [x] No TypeScript errors in `/types/index.ts`, `/lib/constants.ts`, `/lib/location.ts`
