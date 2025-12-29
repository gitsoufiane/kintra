import { supabase } from "@/lib/supabase";

/**
 * Save or update a push token for the current user
 */
export async function savePushToken(
  token: string,
  platform: "ios" | "android",
): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    console.warn("Cannot save push token: no authenticated user");
    return;
  }

  const { error } = await supabase.from("push_tokens").upsert(
    {
      user_id: user.id,
      token,
      platform,
    },
    {
      onConflict: "user_id,token",
    },
  );

  if (error) {
    console.error("Failed to save push token:", error);
    throw error;
  }

  console.log(`Push token saved for user ${user.id}`);
}

/**
 * Delete a push token (call on sign out)
 */
export async function deletePushToken(token: string): Promise<void> {
  const { error } = await supabase
    .from("push_tokens")
    .delete()
    .eq("token", token);

  if (error) {
    console.error("Failed to delete push token:", error);
    throw error;
  }

  console.log("Push token deleted");
}

/**
 * Get all push tokens for a user
 */
export async function getUserPushTokens(
  userId: string,
): Promise<{ token: string; platform: string }[]> {
  const { data, error } = await supabase
    .from("push_tokens")
    .select("token, platform")
    .eq("user_id", userId);

  if (error) {
    console.error("Failed to get push tokens:", error);
    throw error;
  }

  return data || [];
}

/**
 * Get push tokens for multiple users
 */
export async function getPushTokensForUsers(
  userIds: string[],
): Promise<string[]> {
  if (userIds.length === 0) return [];

  const { data, error } = await supabase
    .from("push_tokens")
    .select("token")
    .in("user_id", userIds);

  if (error) {
    console.error("Failed to get push tokens for users:", error);
    return [];
  }

  return data?.map((d) => d.token) || [];
}

/**
 * Get push tokens for all accepted participants of a game
 */
export async function getPushTokensForGameParticipants(
  gameId: string,
): Promise<string[]> {
  // First get all accepted participant user IDs
  const { data: participants, error: participantsError } = await supabase
    .from("game_participants")
    .select("user_id")
    .eq("game_id", gameId)
    .eq("status", "accepted");

  if (participantsError || !participants) {
    console.error("Failed to get game participants:", participantsError);
    return [];
  }

  const userIds = participants.map((p) => p.user_id);
  return getPushTokensForUsers(userIds);
}
