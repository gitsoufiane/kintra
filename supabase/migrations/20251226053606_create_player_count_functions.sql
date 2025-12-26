-- Migration: Create RPC functions for atomic player count management
-- These functions ensure atomic updates to current_players and auto-manage game status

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

-- Add comments for documentation
COMMENT ON FUNCTION public.increment_players(UUID) IS
  'Atomically increments player count and auto-sets status to full when max_players is reached';
COMMENT ON FUNCTION public.decrement_players(UUID) IS
  'Atomically decrements player count and auto-sets status back to open if it was full';
