import { supabase } from "@/lib/supabase";
import { Connection, ConnectionStatus, Profile } from "@/types";

export interface ConnectionWithProfiles extends Connection {
  requester: Profile;
  receiver: Profile;
}

/**
 * Send a connection request to another user
 */
export async function sendConnectionRequest(
  receiverId: string,
): Promise<Connection> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("connections")
    .insert({
      requester_id: user.id,
      receiver_id: receiverId,
      status: "pending",
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Respond to a connection request (accept or reject)
 */
export async function respondToConnectionRequest(
  connectionId: string,
  status: "accepted" | "rejected",
): Promise<Connection> {
  const { data, error } = await supabase
    .from("connections")
    .update({
      status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", connectionId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Cancel a pending connection request (requester only)
 */
export async function cancelConnectionRequest(
  connectionId: string,
): Promise<void> {
  const { error } = await supabase
    .from("connections")
    .delete()
    .eq("id", connectionId);

  if (error) throw error;
}

/**
 * Block a user (creates or updates connection to blocked status)
 */
export async function blockUser(userId: string): Promise<Connection> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Check if connection already exists
  const { data: existing } = await supabase
    .from("connections")
    .select()
    .or(
      `and(requester_id.eq.${user.id},receiver_id.eq.${userId}),and(requester_id.eq.${userId},receiver_id.eq.${user.id})`,
    )
    .single();

  if (existing) {
    // Update existing connection to blocked
    const { data, error } = await supabase
      .from("connections")
      .update({
        status: "blocked",
        updated_at: new Date().toISOString(),
      })
      .eq("id", existing.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } else {
    // Create new blocked connection
    const { data, error } = await supabase
      .from("connections")
      .insert({
        requester_id: user.id,
        receiver_id: userId,
        status: "blocked",
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}

/**
 * Get all connections for the current user
 */
export async function getConnections(
  status?: ConnectionStatus,
): Promise<ConnectionWithProfiles[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  let query = supabase
    .from("connections")
    .select(
      `
      *,
      requester:profiles!requester_id(*),
      receiver:profiles!receiver_id(*)
    `,
    )
    .or(`requester_id.eq.${user.id},receiver_id.eq.${user.id}`)
    .order("updated_at", { ascending: false });

  if (status) {
    query = query.eq("status", status);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

/**
 * Get pending connection requests received by current user
 */
export async function getPendingRequests(): Promise<ConnectionWithProfiles[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("connections")
    .select(
      `
      *,
      requester:profiles!requester_id(*),
      receiver:profiles!receiver_id(*)
    `,
    )
    .eq("receiver_id", user.id)
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

/**
 * Get the connection status between current user and another user
 */
export async function getConnectionStatus(
  userId: string,
): Promise<Connection | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("connections")
    .select()
    .or(
      `and(requester_id.eq.${user.id},receiver_id.eq.${userId}),and(requester_id.eq.${userId},receiver_id.eq.${user.id})`,
    )
    .maybeSingle();

  if (error) throw error;
  return data;
}

/**
 * Remove a connection (unfriend/disconnect)
 */
export async function removeConnection(connectionId: string): Promise<void> {
  const { error } = await supabase
    .from("connections")
    .delete()
    .eq("id", connectionId);

  if (error) throw error;
}
