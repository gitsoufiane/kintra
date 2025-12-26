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
