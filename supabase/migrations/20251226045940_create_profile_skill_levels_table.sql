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
