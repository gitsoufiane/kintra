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
  skill_level TEXT NOT NULL DEFAULT 'beginner' CHECK (skill_level IN ('beginner', 'intermediate', 'advanced')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'full', 'cancelled', 'completed', 'closed')),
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
CREATE INDEX games_skill_level_idx ON games (skill_level);
CREATE INDEX games_creator_id_idx ON games (creator_id);
