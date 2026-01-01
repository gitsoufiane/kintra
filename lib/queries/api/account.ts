import { supabase } from "@/lib/supabase";

export async function deleteAccount(): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Delete user's games (cascades to participants)
  const { error: gamesError } = await supabase
    .from("games")
    .delete()
    .eq("creator_id", user.id);
  if (gamesError) throw gamesError;

  // Delete participations in other games
  const { error: participantsError } = await supabase
    .from("game_participants")
    .delete()
    .eq("user_id", user.id);
  if (participantsError) throw participantsError;

  // Delete skill levels
  const { error: skillsError } = await supabase
    .from("profile_skill_levels")
    .delete()
    .eq("profile_id", user.id);
  if (skillsError) throw skillsError;

  // Delete push tokens
  const { error: tokensError } = await supabase
    .from("push_tokens")
    .delete()
    .eq("user_id", user.id);
  if (tokensError) throw tokensError;

  // Delete profile
  const { error: profileError } = await supabase
    .from("profiles")
    .delete()
    .eq("id", user.id);
  if (profileError) throw profileError;

  // Note: The auth.users record will remain but profile is deleted
  // User will be signed out after this function completes
}
