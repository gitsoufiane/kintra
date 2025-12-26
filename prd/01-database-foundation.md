# PRD 01: Database & Foundation

## Overview
Set up Supabase database tables, TypeScript types, constants, and utility functions that all other features depend on.

## Prerequisites
- Supabase project already configured (`.env` has credentials)
- Auth already working

---

## Deliverables

### 1. Supabase Tables

#### `profiles` table
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  sports TEXT[] DEFAULT '{}',
  location_lat DOUBLE PRECISION,
  location_lng DOUBLE PRECISION,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Public profiles are viewable by everyone"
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

#### `games` table
```sql
CREATE TABLE games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  sport_type TEXT NOT NULL CHECK (sport_type IN ('football', 'basketball', 'volleyball', 'tennis', 'padel')),
  title TEXT NOT NULL,
  description TEXT,
  skill_level TEXT NOT NULL DEFAULT 'all_levels' CHECK (skill_level IN ('beginner', 'intermediate', 'advanced', 'all_levels')),
  location_name TEXT NOT NULL,
  location_address TEXT NOT NULL,
  location_lat DOUBLE PRECISION NOT NULL,
  location_lng DOUBLE PRECISION NOT NULL,
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER DEFAULT 60,
  max_players INTEGER NOT NULL DEFAULT 10,
  current_players INTEGER NOT NULL DEFAULT 1,
  price DECIMAL(10,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'full', 'cancelled', 'completed')),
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

-- Index for location-based queries
CREATE INDEX games_location_idx ON games (location_lat, location_lng);
CREATE INDEX games_sport_type_idx ON games (sport_type);
CREATE INDEX games_scheduled_at_idx ON games (scheduled_at);
```

#### `game_participants` table
```sql
CREATE TABLE game_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(game_id, user_id)
);

-- Enable RLS
ALTER TABLE game_participants ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view participants of games"
  ON game_participants FOR SELECT USING (true);

CREATE POLICY "Users can request to join games"
  ON game_participants FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Game creators can update participant status"
  ON game_participants FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM games WHERE games.id = game_participants.game_id AND games.creator_id = auth.uid()
    )
  );

CREATE POLICY "Users can cancel their own requests"
  ON game_participants FOR DELETE USING (auth.uid() = user_id);
```

---

### 2. TypeScript Types

**File: `/types/index.ts`**
```typescript
export type SportType = 'football' | 'basketball' | 'volleyball' | 'tennis' | 'padel';

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'all_levels';

export type GameStatus = 'open' | 'full' | 'cancelled' | 'completed';

export type ParticipantStatus = 'pending' | 'accepted' | 'rejected';

export interface Profile {
  id: string;
  display_name: string;
  avatar_url: string | null;
  sports: SportType[];
  location_lat: number | null;
  location_lng: number | null;
  created_at: string;
  updated_at: string;
}

export interface Game {
  id: string;
  creator_id: string;
  sport_type: SportType;
  title: string;
  description: string | null;
  skill_level: SkillLevel;
  location_name: string;
  location_address: string;
  location_lat: number;
  location_lng: number;
  scheduled_at: string;
  duration_minutes: number | null;
  max_players: number;
  current_players: number;
  price: number;
  status: GameStatus;
  created_at: string;
  updated_at: string;
  // Joined data
  creator?: Profile;
}

export interface GameParticipant {
  id: string;
  game_id: string;
  user_id: string;
  status: ParticipantStatus;
  created_at: string;
  // Joined data
  user?: Profile;
}

export interface CreateGameInput {
  sport_type: SportType;
  title: string;
  description?: string;
  skill_level: SkillLevel;
  location_name: string;
  location_address: string;
  location_lat: number;
  location_lng: number;
  scheduled_at: string;
  duration_minutes?: number;
  max_players: number;
  price?: number;
}
```

---

### 3. Constants

**File: `/lib/constants.ts`**
```typescript
import { SportType, SkillLevel } from '@/types';

export const SPORTS: { type: SportType; label: string; icon: string }[] = [
  { type: 'football', label: 'Football', icon: 'circle-dot' },
  { type: 'basketball', label: 'Basketball', icon: 'circle' },
  { type: 'volleyball', label: 'Volleyball', icon: 'circle' },
  { type: 'tennis', label: 'Tennis', icon: 'circle' },
  { type: 'padel', label: 'Padel', icon: 'square' },
];

export const SKILL_LEVELS: { value: SkillLevel; label: string }[] = [
  { value: 'all_levels', label: 'All Levels' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

export const DISTANCE_OPTIONS = [
  { value: 5, label: '5 km' },
  { value: 10, label: '10 km' },
  { value: 25, label: '25 km' },
  { value: 50, label: '50 km' },
];

export const DEFAULT_MAX_PLAYERS = 10;
export const DEFAULT_DURATION_MINUTES = 60;
```

---

### 4. Location Utilities

**File: `/lib/location.ts`**
```typescript
// Haversine formula to calculate distance between two coordinates
export function getDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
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

| File | Purpose |
|------|---------|
| `/types/index.ts` | TypeScript type definitions |
| `/lib/constants.ts` | App constants (sports, skill levels) |
| `/lib/location.ts` | Location utility functions |

## Supabase Setup Steps

1. Go to Supabase Dashboard → SQL Editor
2. Run the SQL for `profiles` table
3. Run the SQL for `games` table
4. Run the SQL for `game_participants` table
5. Verify tables in Table Editor
6. Test RLS policies

## Acceptance Criteria

- [ ] All 3 tables created in Supabase with RLS enabled
- [ ] Profile auto-created when user signs up
- [ ] Types file exports all interfaces
- [ ] Constants file has sports and skill levels
- [ ] Location utils calculate distance correctly
- [ ] No TypeScript errors
