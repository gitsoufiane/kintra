import { supabase } from "@/lib/supabase";
import { GameParticipant, ParticipantStatus, Profile } from "@/types";

export interface JoinGameInput {
  gameId: string;
}

export async function joinGame(input: JoinGameInput): Promise<GameParticipant> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("game_participants")
    .insert({
      game_id: input.gameId,
      participant_id: user.id,
      status: "pending",
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function leaveGame(participantId: string): Promise<void> {
  // First get the participant to check status
  const { data: participant, error: fetchError } = await supabase
    .from("game_participants")
    .select("status, game_id")
    .eq("id", participantId)
    .single();

  if (fetchError) throw fetchError;

  // If was accepted, decrement player count atomically
  if (participant.status === "accepted") {
    await supabase.rpc("decrement_players", { game_id: participant.game_id });
  }

  const { error } = await supabase
    .from("game_participants")
    .delete()
    .eq("id", participantId);

  if (error) throw error;
}

export async function acceptRequest(
  participantId: string,
  gameId: string,
): Promise<void> {
  const { error: updateError } = await supabase
    .from("game_participants")
    .update({ status: "accepted" })
    .eq("id", participantId);

  if (updateError) throw updateError;

  // Increment player count atomically
  const { error: rpcError } = await supabase.rpc("increment_players", {
    game_id: gameId,
  });

  if (rpcError) throw rpcError;
}

export async function rejectRequest(participantId: string): Promise<void> {
  const { error } = await supabase
    .from("game_participants")
    .update({ status: "rejected" })
    .eq("id", participantId);

  if (error) throw error;
}

export async function getParticipantStatus(
  gameId: string,
  userId: string,
): Promise<ParticipantStatus | null> {
  const { data, error } = await supabase
    .from("game_participants")
    .select("status")
    .eq("game_id", gameId)
    .eq("participant_id", userId)
    .maybeSingle();

  if (error) throw error;
  return data?.status || null;
}

export interface GameParticipantWithProfile extends GameParticipant {
  participant: Profile;
}

export async function fetchGameParticipants(
  gameId: string,
): Promise<GameParticipantWithProfile[]> {
  const { data, error } = await supabase
    .from("game_participants")
    .select("*, participant:profiles!participant_id(*)")
    .eq("game_id", gameId);

  if (error) throw error;
  return data || [];
}

export async function getMyParticipation(
  gameId: string,
): Promise<GameParticipant | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("game_participants")
    .select("*")
    .eq("game_id", gameId)
    .eq("participant_id", user.id)
    .maybeSingle();

  if (error) throw error;
  return data;
}
