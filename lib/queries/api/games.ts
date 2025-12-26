import { supabase } from "@/lib/supabase";
import {
  Game,
  CreateGameInput,
  ActivityType,
  Profile,
  GameParticipant,
} from "@/types";
import { getDistanceKm } from "@/lib/location";

export interface GameWithDistance extends Game {
  distance: number;
}

export interface FetchGamesParams {
  userLat: number;
  userLng: number;
  activityType?: ActivityType | null;
  maxDistance: number;
}

export async function fetchGames(
  params: FetchGamesParams,
): Promise<GameWithDistance[]> {
  const { userLat, userLng, activityType, maxDistance } = params;

  let query = supabase
    .from("games")
    .select("*, creator:profiles!creator_id(*)")
    .eq("status", "open")
    .gte("scheduled_at", new Date().toISOString())
    .order("scheduled_at", { ascending: true });

  if (activityType) {
    query = query.eq("activity_type", activityType);
  }

  const { data, error } = await query;
  if (error) throw error;

  // Calculate distances and filter client-side
  const gamesWithDistance = (data || [])
    .map((game) => ({
      ...game,
      distance: getDistanceKm(
        userLat,
        userLng,
        game.location_lat,
        game.location_lng,
      ),
    }))
    .filter((game) => game.distance <= maxDistance)
    .sort((a, b) => a.distance - b.distance);

  return gamesWithDistance;
}

export interface GameDetails extends Game {
  creator: Profile;
  participants: (GameParticipant & {
    participant: Profile;
  })[];
}

export async function fetchGameDetails(gameId: string): Promise<GameDetails> {
  const { data, error } = await supabase
    .from("games")
    .select(
      `
      *,
      creator:profiles!creator_id(*, skill_levels:profile_skill_levels(*)),
      participants:game_participants(
        *,
        participant:profiles!participant_id(*)
      )
    `,
    )
    .eq("id", gameId)
    .single();

  if (error) throw error;
  return data;
}

export async function createGame(input: CreateGameInput): Promise<Game> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("games")
    .insert({
      ...input,
      creator_id: user.id,
      current_players: 1, // Creator counts as first player
      status: "open",
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateGame(
  gameId: string,
  updates: Partial<Omit<Game, "id" | "creator_id" | "created_at">>,
): Promise<Game> {
  const { data, error } = await supabase
    .from("games")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", gameId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteGame(gameId: string): Promise<void> {
  const { error } = await supabase.from("games").delete().eq("id", gameId);

  if (error) throw error;
}

// My Games queries
export interface MyCreatedGame extends Game {
  pending_count: number;
}

export async function fetchMyCreatedGames(
  userId: string,
): Promise<MyCreatedGame[]> {
  const { data, error } = await supabase
    .from("games")
    .select(
      `
      *,
      game_participants(status)
    `,
    )
    .eq("creator_id", userId)
    .order("scheduled_at", { ascending: true });

  if (error) throw error;

  // Transform to include pending count
  return (data || []).map((game) => ({
    ...game,
    pending_count:
      game.game_participants?.filter(
        (p: { status: string }) => p.status === "pending",
      ).length || 0,
  }));
}

export interface JoinedGame {
  id: string;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
  game: Game & { creator: Profile };
}

export async function fetchJoinedGames(userId: string): Promise<JoinedGame[]> {
  const { data, error } = await supabase
    .from("game_participants")
    .select("*, game:games(*, creator:profiles!creator_id(*))")
    .eq("participant_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

// RPC functions for atomic player count management
export async function incrementPlayers(gameId: string): Promise<Game> {
  const { data, error } = await supabase.rpc("increment_players", {
    game_id: gameId,
  });

  if (error) throw error;
  return data;
}

export async function decrementPlayers(gameId: string): Promise<Game> {
  const { data, error } = await supabase.rpc("decrement_players", {
    game_id: gameId,
  });

  if (error) throw error;
  return data;
}

// Game status management functions

/**
 * Close game to new players
 * Status transition: open/full -> closed
 */
export async function closeGame(gameId: string): Promise<Game> {
  const { data, error } = await supabase
    .from("games")
    .update({
      status: "closed",
      updated_at: new Date().toISOString(),
    })
    .eq("id", gameId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Reopen a closed game
 * Status transition: closed -> open (or full based on player count)
 */
export async function reopenGame(gameId: string): Promise<Game> {
  // First check if game should be 'full' based on current_players
  const { data: game, error: fetchError } = await supabase
    .from("games")
    .select("current_players, max_players")
    .eq("id", gameId)
    .single();

  if (fetchError) throw fetchError;

  const newStatus = game.current_players >= game.max_players ? "full" : "open";

  const { data, error } = await supabase
    .from("games")
    .update({
      status: newStatus,
      updated_at: new Date().toISOString(),
    })
    .eq("id", gameId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Mark game as completed
 * Status transition: any -> completed (except cancelled)
 */
export async function completeGame(gameId: string): Promise<Game> {
  const { data, error } = await supabase
    .from("games")
    .update({
      status: "completed",
      updated_at: new Date().toISOString(),
    })
    .eq("id", gameId)
    .select()
    .single();

  if (error) throw error;
  return data;
}
