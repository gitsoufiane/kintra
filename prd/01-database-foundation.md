# PRD 01: Database Foundation

## Overview

Foundation layer for the KINTRA app including Supabase tables, Row Level Security policies, RPC functions, storage configuration, and TypeScript types.

---

## Prerequisites

- Supabase project created
- Environment variables configured (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_KEY`)

---

## Database Schema

### Table: `profiles`

Stores user profile information. Auto-created on auth signup via database trigger.

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  preferred_activities TEXT[] DEFAULT '{}',
  city TEXT,
  state TEXT,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  visibility TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'connections', 'private')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX profiles_display_name_idx ON profiles(display_name);
CREATE INDEX profiles_location_idx ON profiles(lat, lng) WHERE lat IS NOT NULL AND lng IS NOT NULL;
CREATE INDEX profiles_visibility_idx ON profiles(visibility);

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can delete own profile"
  ON profiles FOR DELETE USING (auth.uid() = id);
```

| Column                 | Type             | Constraints                                         | Description              |
| ---------------------- | ---------------- | --------------------------------------------------- | ------------------------ |
| `id`                   | UUID             | PK, FK to auth.users                                | User ID                  |
| `display_name`         | TEXT             | NOT NULL                                            | User's display name      |
| `avatar_url`           | TEXT             | nullable                                            | Supabase Storage URL     |
| `bio`                  | TEXT             | nullable, max 500                                   | User bio                 |
| `preferred_activities` | TEXT[]           | default '{}'                                        | Array of ActivityType    |
| `city`                 | TEXT             | nullable                                            | User's city              |
| `state`                | TEXT             | nullable                                            | User's state             |
| `lat`                  | DOUBLE PRECISION | nullable                                            | User's latitude          |
| `lng`                  | DOUBLE PRECISION | nullable                                            | User's longitude         |
| `visibility`           | TEXT             | NOT NULL, default 'public', CHECK constraint        | Profile visibility       |
| `created_at`           | TIMESTAMPTZ      | default NOW()                                       | Creation timestamp       |
| `updated_at`           | TIMESTAMPTZ      | default NOW()                                       | Last update timestamp    |

**Visibility Values:**
- `public` - Visible to everyone in people discovery
- `connections` - Visible only to connected users
- `private` - Hidden from people discovery entirely

**Auto-creation Trigger:**

```sql
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', 'User'));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

---

### Table: `games`

Stores game/hangout information.

```sql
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
  skill_level TEXT NOT NULL DEFAULT 'beginner' CHECK (skill_level IN ('beginner', 'intermediate', 'advanced')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'full', 'cancelled', 'completed', 'closed')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX games_creator_id_idx ON games(creator_id);
CREATE INDEX games_activity_type_idx ON games(activity_type);
CREATE INDEX games_status_idx ON games(status);
CREATE INDEX games_scheduled_at_idx ON games(scheduled_at);
CREATE INDEX games_location_idx ON games(location_lat, location_lng);

-- RLS Policies
ALTER TABLE games ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Games are viewable by everyone"
  ON games FOR SELECT USING (true);

CREATE POLICY "Users can create games"
  ON games FOR INSERT WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can update own games"
  ON games FOR UPDATE USING (auth.uid() = creator_id);

CREATE POLICY "Creators can delete own games"
  ON games FOR DELETE USING (auth.uid() = creator_id);
```

| Column            | Type             | Constraints                  | Description           |
| ----------------- | ---------------- | ---------------------------- | --------------------- |
| `id`              | UUID             | PK, auto-generated           | Game ID               |
| `creator_id`      | UUID             | FK to profiles, NOT NULL     | Creator's user ID     |
| `activity_type`   | TEXT             | NOT NULL                     | Activity enum value   |
| `title`           | TEXT             | NOT NULL, max 100            | Game title            |
| `description`     | TEXT             | nullable, max 500            | Game description      |
| `location_name`   | TEXT             | NOT NULL                     | Location display name |
| `location_lat`    | DOUBLE PRECISION | NOT NULL                     | Latitude              |
| `location_lng`    | DOUBLE PRECISION | NOT NULL                     | Longitude             |
| `scheduled_at`    | TIMESTAMPTZ      | NOT NULL                     | Game date/time        |
| `max_players`     | INTEGER          | NOT NULL, default 2          | Maximum players       |
| `current_players` | INTEGER          | NOT NULL, default 1          | Current player count  |
| `skill_level`     | TEXT             | NOT NULL, default 'beginner' | Required skill level  |
| `status`          | TEXT             | NOT NULL, default 'open'     | Game status           |
| `created_at`      | TIMESTAMPTZ      | default NOW()                | Creation timestamp    |
| `updated_at`      | TIMESTAMPTZ      | default NOW()                | Last update timestamp |

---

### Table: `game_participants`

Tracks join requests and participation status.

```sql
CREATE TABLE game_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  participant_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(game_id, participant_id)
);

-- Indexes
CREATE INDEX game_participants_game_id_idx ON game_participants(game_id);
CREATE INDEX game_participants_participant_id_idx ON game_participants(participant_id);
CREATE INDEX game_participants_status_idx ON game_participants(status);

-- RLS Policies
ALTER TABLE game_participants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants are viewable by everyone"
  ON game_participants FOR SELECT USING (true);

CREATE POLICY "Users can request to join games"
  ON game_participants FOR INSERT
  WITH CHECK (
    auth.uid() = participant_id AND
    NOT EXISTS (
      SELECT 1 FROM games WHERE id = game_id AND creator_id = auth.uid()
    )
  );

CREATE POLICY "Game creators can update participant status"
  ON game_participants FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM games WHERE id = game_id AND creator_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own participation"
  ON game_participants FOR DELETE
  USING (auth.uid() = participant_id);
```

| Column           | Type        | Constraints                 | Description           |
| ---------------- | ----------- | --------------------------- | --------------------- |
| `id`             | UUID        | PK, auto-generated          | Participant record ID |
| `game_id`        | UUID        | FK to games, NOT NULL       | Game ID               |
| `participant_id` | UUID        | FK to profiles, NOT NULL    | Participant's user ID |
| `status`         | TEXT        | NOT NULL, default 'pending' | Request status        |
| `created_at`     | TIMESTAMPTZ | default NOW()               | Request timestamp     |

**Constraint:** UNIQUE(game_id, participant_id) - prevents duplicate requests

---

### Table: `profile_skill_levels`

Stores user skill levels per activity.

```sql
CREATE TABLE profile_skill_levels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  skill_level TEXT NOT NULL DEFAULT 'beginner' CHECK (skill_level IN ('beginner', 'intermediate', 'advanced')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(profile_id, activity_type)
);

-- Indexes
CREATE INDEX profile_skill_levels_profile_id_idx ON profile_skill_levels(profile_id);

-- RLS Policies
ALTER TABLE profile_skill_levels ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Skill levels are viewable by everyone"
  ON profile_skill_levels FOR SELECT USING (true);

CREATE POLICY "Users can insert own skill levels"
  ON profile_skill_levels FOR INSERT WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Users can update own skill levels"
  ON profile_skill_levels FOR UPDATE USING (auth.uid() = profile_id);

CREATE POLICY "Users can delete own skill levels"
  ON profile_skill_levels FOR DELETE USING (auth.uid() = profile_id);
```

---

### Table: `push_tokens`

Stores push notification tokens for users.

```sql
CREATE TABLE push_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('ios', 'android')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, token)
);

-- Indexes
CREATE INDEX push_tokens_user_id_idx ON push_tokens(user_id);

-- RLS Policies
ALTER TABLE push_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own tokens"
  ON push_tokens FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Service can read tokens for sending"
  ON push_tokens FOR SELECT USING (true);
```

---

### Table: `connections`

Tracks user-to-user connections for networking.

```sql
CREATE TABLE connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'blocked')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(requester_id, receiver_id),
  CHECK (requester_id != receiver_id)
);

-- Indexes
CREATE INDEX connections_requester_id_idx ON connections(requester_id);
CREATE INDEX connections_receiver_id_idx ON connections(receiver_id);
CREATE INDEX connections_status_idx ON connections(status);

-- RLS Policies
ALTER TABLE connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can see their connections"
  ON connections FOR SELECT
  USING (auth.uid() = requester_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can send connection requests"
  ON connections FOR INSERT
  WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Users can respond to requests"
  ON connections FOR UPDATE
  USING (auth.uid() = receiver_id);

CREATE POLICY "Users can cancel requests"
  ON connections FOR DELETE
  USING (auth.uid() = requester_id);
```

| Column         | Type        | Constraints                 | Description         |
| -------------- | ----------- | --------------------------- | ------------------- |
| `id`           | UUID        | PK, auto-generated          | Connection ID       |
| `requester_id` | UUID        | FK to profiles, NOT NULL    | User who sent request |
| `receiver_id`  | UUID        | FK to profiles, NOT NULL    | User who received request |
| `status`       | TEXT        | NOT NULL, default 'pending' | Connection status   |
| `created_at`   | TIMESTAMPTZ | default NOW()               | Creation timestamp  |
| `updated_at`   | TIMESTAMPTZ | default NOW()               | Last update         |

**Status Values:**
- `pending` - Awaiting response
- `accepted` - Connected
- `rejected` - Request declined
- `blocked` - User blocked by receiver

---

### Table: `conversations`

Stores conversation threads (direct messages and game chats).

```sql
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL CHECK (type IN ('direct', 'game')),
  game_id UUID REFERENCES games(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX conversations_type_idx ON conversations(type);
CREATE INDEX conversations_game_id_idx ON conversations(game_id) WHERE game_id IS NOT NULL;

-- RLS Policies
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own conversations"
  ON conversations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM conversation_participants
      WHERE conversation_id = conversations.id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create conversations"
  ON conversations FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Participants can update conversation"
  ON conversations FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM conversation_participants
      WHERE conversation_id = conversations.id
      AND user_id = auth.uid()
    )
  );
```

| Column       | Type        | Constraints            | Description                    |
| ------------ | ----------- | ---------------------- | ------------------------------ |
| `id`         | UUID        | PK, auto-generated     | Conversation ID                |
| `type`       | TEXT        | NOT NULL, CHECK        | 'direct' or 'game'             |
| `game_id`    | UUID        | FK to games, nullable  | Associated game (for game chats) |
| `created_at` | TIMESTAMPTZ | default NOW()          | Creation timestamp             |
| `updated_at` | TIMESTAMPTZ | default NOW()          | Last activity timestamp        |

---

### Table: `conversation_participants`

Tracks participants in conversations.

```sql
CREATE TABLE conversation_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  last_read_at TIMESTAMPTZ DEFAULT NOW(),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(conversation_id, user_id)
);

-- Indexes
CREATE INDEX conv_participants_conversation_idx ON conversation_participants(conversation_id);
CREATE INDEX conv_participants_user_idx ON conversation_participants(user_id);

-- RLS Policies
ALTER TABLE conversation_participants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own participation"
  ON conversation_participants FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can view co-participants"
  ON conversation_participants FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM conversation_participants cp
      WHERE cp.conversation_id = conversation_participants.conversation_id
      AND cp.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can join conversations"
  ON conversation_participants FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update read status"
  ON conversation_participants FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can leave conversations"
  ON conversation_participants FOR DELETE
  USING (user_id = auth.uid());
```

| Column            | Type        | Constraints                   | Description             |
| ----------------- | ----------- | ----------------------------- | ----------------------- |
| `id`              | UUID        | PK, auto-generated            | Participation ID        |
| `conversation_id` | UUID        | FK to conversations, NOT NULL | Conversation ID         |
| `user_id`         | UUID        | FK to profiles, NOT NULL      | Participant user ID     |
| `last_read_at`    | TIMESTAMPTZ | default NOW()                 | Last read timestamp     |
| `joined_at`       | TIMESTAMPTZ | default NOW()                 | When user joined        |

---

### Table: `messages`

Stores individual messages in conversations.

```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX messages_conversation_idx ON messages(conversation_id, created_at DESC);
CREATE INDEX messages_sender_idx ON messages(sender_id);

-- RLS Policies
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view messages in conversations"
  ON messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM conversation_participants
      WHERE conversation_id = messages.conversation_id
      AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can send messages"
  ON messages FOR INSERT
  WITH CHECK (
    sender_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM conversation_participants
      WHERE conversation_id = messages.conversation_id
      AND user_id = auth.uid()
    )
  );
```

| Column            | Type        | Constraints                   | Description         |
| ----------------- | ----------- | ----------------------------- | ------------------- |
| `id`              | UUID        | PK, auto-generated            | Message ID          |
| `conversation_id` | UUID        | FK to conversations, NOT NULL | Parent conversation |
| `sender_id`       | UUID        | FK to profiles, NOT NULL      | Message sender      |
| `content`         | TEXT        | NOT NULL                      | Message text        |
| `created_at`      | TIMESTAMPTZ | default NOW()                 | Send timestamp      |

---

## RPC Functions

### `increment_players`

Atomically increments player count and manages game status.

```sql
CREATE OR REPLACE FUNCTION increment_players(game_id UUID)
RETURNS games AS $$
DECLARE
  result games;
BEGIN
  UPDATE games
  SET
    current_players = current_players + 1,
    status = CASE
      WHEN current_players + 1 >= max_players THEN 'full'
      ELSE status
    END,
    updated_at = NOW()
  WHERE id = game_id
    AND status = 'open'
    AND current_players < max_players
  RETURNING * INTO result;

  IF result IS NULL THEN
    RAISE EXCEPTION 'Game is not available for joining';
  END IF;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION increment_players(UUID) TO authenticated;
```

### `decrement_players`

Atomically decrements player count and reopens game if needed.

```sql
CREATE OR REPLACE FUNCTION decrement_players(game_id UUID)
RETURNS games AS $$
DECLARE
  result games;
BEGIN
  UPDATE games
  SET
    current_players = GREATEST(current_players - 1, 1),
    status = CASE
      WHEN status = 'full' THEN 'open'
      ELSE status
    END,
    updated_at = NOW()
  WHERE id = game_id
    AND current_players > 1
  RETURNING * INTO result;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION decrement_players(UUID) TO authenticated;
```

---

## Storage Bucket

### `avatars`

Stores user profile photos.

```sql
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  5242880, -- 5MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
);

-- Storage Policies
CREATE POLICY "Avatar images are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update own avatar"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'avatars' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete own avatar"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'avatars' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );
```

**Configuration:**

- Max file size: 5MB
- Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`
- Path pattern: `{user_id}/avatar.{extension}`

---

## TypeScript Types

**File:** `/types/index.ts`

```typescript
// Enums
export type ActivityType =
  | "bowling"
  | "tennis"
  | "pickleball"
  | "billiards"
  | "chess"
  | "hiking";

export type GameStatus = "open" | "full" | "cancelled" | "completed" | "closed";

export type ParticipantStatus = "pending" | "accepted" | "rejected";

export type SkillLevel = "beginner" | "intermediate" | "advanced";

export type ConnectionStatus = "pending" | "accepted" | "rejected" | "blocked";

export type ProfileVisibility = "public" | "connections" | "private";

export type ConversationType = "direct" | "game";

// Interfaces
export interface Profile {
  id: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  preferred_activities: ActivityType[];
  city: string | null;
  state: string | null;
  lat: number | null;
  lng: number | null;
  visibility: ProfileVisibility;
  created_at: string;
  updated_at: string;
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
  skill_level: SkillLevel;
  status: GameStatus;
  created_at: string;
  updated_at: string;
  creator?: Profile;
}

export interface GameParticipant {
  id: string;
  game_id: string;
  participant_id: string;
  status: ParticipantStatus;
  created_at: string;
  participant?: Profile;
  game?: Game;
}

export interface PushToken {
  id: string;
  user_id: string;
  token: string;
  platform: "ios" | "android";
  created_at: string;
}

export interface Connection {
  id: string;
  requester_id: string;
  receiver_id: string;
  status: ConnectionStatus;
  created_at: string;
  updated_at: string;
  requester?: Profile;
  receiver?: Profile;
}

export interface Conversation {
  id: string;
  type: ConversationType;
  game_id: string | null;
  created_at: string;
  updated_at: string;
  participants?: ConversationParticipant[];
  game?: Game;
  last_message?: Message;
}

export interface ConversationParticipant {
  id: string;
  conversation_id: string;
  user_id: string;
  last_read_at: string;
  joined_at: string;
  user?: Profile;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  sender?: Profile;
}

// Extended Types
export interface UserWithDistance extends Profile {
  distance: number;
  connection_status?: ConnectionStatus | null;
}

export interface ConversationWithDetails extends Conversation {
  participants: ConversationParticipant[];
  last_message: Message | null;
  unread_count: number;
  other_user?: Profile; // For direct messages
}

// Input Types
export interface CreateGameInput {
  activity_type: ActivityType;
  title: string;
  description?: string;
  location_name: string;
  location_lat: number;
  location_lng: number;
  scheduled_at: string;
  max_players: number;
  skill_level: SkillLevel;
}

export interface UpdateProfileInput {
  display_name?: string;
  avatar_url?: string | null;
  bio?: string | null;
  preferred_activities?: ActivityType[];
  city?: string | null;
  state?: string | null;
  lat?: number | null;
  lng?: number | null;
  visibility?: ProfileVisibility;
}

export interface UpsertSkillLevelInput {
  activity_type: ActivityType;
  skill_level: SkillLevel;
}

export interface SendMessageInput {
  conversation_id: string;
  content: string;
}

export interface CreateConversationInput {
  type: ConversationType;
  participant_ids: string[];
  game_id?: string;
}
```

---

## Constants

**File:** `/lib/constants.ts`

```typescript
export const ACTIVITIES = [
  { type: "bowling", label: "Bowling", emoji: "🎳" },
  { type: "tennis", label: "Tennis", emoji: "🎾" },
  { type: "pickleball", label: "Pickleball", emoji: "🏓" },
  { type: "billiards", label: "Billiards", emoji: "🎱" },
  { type: "chess", label: "Chess", emoji: "♟️" },
  { type: "hiking", label: "Hiking", emoji: "🥾" },
] as const;

export const SKILL_LEVELS = [
  { value: "beginner", label: "Beginner", description: "New to the activity" },
  {
    value: "intermediate",
    label: "Intermediate",
    description: "Some experience",
  },
  { value: "advanced", label: "Advanced", description: "Highly skilled" },
] as const;

export const VISIBILITY_OPTIONS = [
  { value: "public", label: "Public", description: "Visible to everyone in people discovery" },
  { value: "connections", label: "Connections Only", description: "Only visible to your connections" },
  { value: "private", label: "Private", description: "Hidden from people discovery" },
] as const;

export const DEFAULT_MAX_PLAYERS = 2;
export const BIO_MAX_LENGTH = 500;
export const TITLE_MAX_LENGTH = 100;
export const DESCRIPTION_MAX_LENGTH = 500;
export const MESSAGE_MAX_LENGTH = 1000;
export const AVATAR_MAX_SIZE = 5 * 1024 * 1024; // 5MB
```

---

## Query Keys Factory

**File:** `/lib/queries/queryKeys.ts`

```typescript
export const queryKeys = {
  profiles: {
    all: ["profiles"] as const,
    current: () => [...queryKeys.profiles.all, "current"] as const,
    currentWithSkills: () =>
      [...queryKeys.profiles.current(), "skills"] as const,
    detail: (id: string) => [...queryKeys.profiles.all, id] as const,
    gamesPlayed: () => [...queryKeys.profiles.all, "gamesPlayed"] as const,
  },
  games: {
    all: ["games"] as const,
    lists: () => [...queryKeys.games.all, "list"] as const,
    list: (filters: Record<string, unknown>) =>
      [...queryKeys.games.lists(), filters] as const,
    details: () => [...queryKeys.games.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.games.details(), id] as const,
  },
  myGames: {
    all: ["myGames"] as const,
    created: (userId: string) =>
      [...queryKeys.myGames.all, "created", userId] as const,
    joined: (userId: string) =>
      [...queryKeys.myGames.all, "joined", userId] as const,
    receivedRequests: (userId: string) =>
      [...queryKeys.myGames.all, "receivedRequests", userId] as const,
    sentRequests: (userId: string) =>
      [...queryKeys.myGames.all, "sentRequests", userId] as const,
  },
  participants: {
    all: ["participants"] as const,
    byGame: (gameId: string) =>
      [...queryKeys.participants.all, "game", gameId] as const,
    status: (gameId: string, userId: string) =>
      [...queryKeys.participants.all, "status", gameId, userId] as const,
    myParticipation: (gameId: string) =>
      [...queryKeys.participants.all, "my", gameId] as const,
  },
  people: {
    all: ["people"] as const,
    list: (filters: Record<string, unknown>) =>
      [...queryKeys.people.all, "list", filters] as const,
  },
  connections: {
    all: ["connections"] as const,
    list: () => [...queryKeys.connections.all, "list"] as const,
    pending: () => [...queryKeys.connections.all, "pending"] as const,
    status: (userId: string) =>
      [...queryKeys.connections.all, "status", userId] as const,
  },
  conversations: {
    all: ["conversations"] as const,
    list: () => [...queryKeys.conversations.all, "list"] as const,
    detail: (id: string) => [...queryKeys.conversations.all, id] as const,
    messages: (id: string) =>
      [...queryKeys.conversations.detail(id), "messages"] as const,
    byGame: (gameId: string) =>
      [...queryKeys.conversations.all, "game", gameId] as const,
    direct: (userId: string) =>
      [...queryKeys.conversations.all, "direct", userId] as const,
  },
};
```

---

## Location Utilities

**File:** `/lib/location.ts`

```typescript
// Haversine formula for distance calculation
export function getDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371; // Earth's radius in km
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

// Privacy-friendly approximate distance display
export function formatApproximateDistance(km: number): string {
  if (km < 1) return "< 1 km";
  if (km < 2) return "~1 km";
  if (km < 3) return "~2 km";
  if (km < 5) return "~3-5 km";
  if (km < 10) return "~5-10 km";
  return "10+ km";
}
```

---

## Files Summary

### Create

| File                        | Purpose                        |
| --------------------------- | ------------------------------ |
| `/types/index.ts`           | TypeScript type definitions    |
| `/lib/constants.ts`         | App constants and enums        |
| `/lib/location.ts`          | Distance calculation utilities |
| `/lib/queries/queryKeys.ts` | React Query key factory        |
| `/lib/supabase.ts`          | Supabase client configuration  |
| `supabase/migrations/*.sql` | Database migration files       |

---

## Acceptance Criteria

- [x] All tables created: `profiles`, `games`, `game_participants`, `profile_skill_levels`, `push_tokens`, `connections`
- [ ] Messaging tables created: `conversations`, `conversation_participants`, `messages`
- [x] RLS policies implemented for all tables
- [x] Profile auto-created on signup via trigger
- [x] Users cannot join own games (RLS enforced)
- [x] RPC functions for atomic player count updates
- [x] Storage bucket configured for avatars
- [x] TypeScript types match database schema
- [x] Query keys factory implemented
- [x] Constants defined for activities, skill levels, visibility, limits
- [x] Location utilities for distance calculation
