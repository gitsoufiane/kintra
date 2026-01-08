import { supabase } from "@/lib/supabase";
import {
  Conversation,
  ConversationParticipant,
  ConversationWithDetails,
  Message,
  MessageWithSender,
  Profile,
} from "@/types";

/**
 * Get all conversations for the current user with last message and unread count
 */
export async function getConversations(): Promise<ConversationWithDetails[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Get all conversations the user is a participant in
  const { data: participations, error: partError } = await supabase
    .from("conversation_participants")
    .select("conversation_id")
    .eq("user_id", user.id);

  if (partError) throw partError;
  if (!participations || participations.length === 0) return [];

  const conversationIds = participations.map((p) => p.conversation_id);

  // Get conversations with participants and last message
  const { data: conversations, error } = await supabase
    .from("conversations")
    .select(
      `
      *,
      participants:conversation_participants(
        *,
        user:profiles(*)
      ),
      game:games(*)
    `,
    )
    .in("id", conversationIds)
    .order("updated_at", { ascending: false });

  if (error) throw error;
  if (!conversations) return [];

  // Get last message for each conversation
  const results: ConversationWithDetails[] = await Promise.all(
    conversations.map(async (conv) => {
      // Get last message
      const { data: messages } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", conv.id)
        .order("created_at", { ascending: false })
        .limit(1);

      const lastMessage = messages?.[0] || undefined;

      // Get user's participation record for unread count
      const userParticipation = conv.participants.find(
        (p: ConversationParticipant) => p.user_id === user.id,
      );
      const lastReadAt = userParticipation?.last_read_at;

      // Count unread messages
      let unreadCount = 0;
      if (lastReadAt) {
        const { count } = await supabase
          .from("messages")
          .select("*", { count: "exact", head: true })
          .eq("conversation_id", conv.id)
          .neq("sender_id", user.id)
          .gt("created_at", lastReadAt);
        unreadCount = count || 0;
      } else {
        // If never read, count all messages not from user
        const { count } = await supabase
          .from("messages")
          .select("*", { count: "exact", head: true })
          .eq("conversation_id", conv.id)
          .neq("sender_id", user.id);
        unreadCount = count || 0;
      }

      // For direct conversations, get the other user
      let otherUser: Profile | undefined;
      if (conv.type === "direct") {
        const otherParticipant = conv.participants.find(
          (p: ConversationParticipant) => p.user_id !== user.id,
        );
        otherUser = otherParticipant?.user as Profile | undefined;
      }

      return {
        ...conv,
        last_message: lastMessage,
        unread_count: unreadCount,
        other_user: otherUser,
      };
    }),
  );

  return results;
}

/**
 * Get a single conversation with participants
 */
export async function getConversation(
  id: string,
): Promise<ConversationWithDetails | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("conversations")
    .select(
      `
      *,
      participants:conversation_participants(
        *,
        user:profiles(*)
      ),
      game:games(*)
    `,
    )
    .eq("id", id)
    .single();

  if (error) throw error;
  if (!data) return null;

  // For direct conversations, get the other user
  let otherUser: Profile | undefined;
  if (data.type === "direct") {
    const otherParticipant = data.participants.find(
      (p: ConversationParticipant) => p.user_id !== user.id,
    );
    otherUser = otherParticipant?.user as Profile | undefined;
  }

  return {
    ...data,
    other_user: otherUser,
  };
}

/**
 * Create a direct 1-on-1 conversation with another user
 */
export async function createDirectConversation(
  userId: string,
): Promise<Conversation> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Create the conversation
  const { data: conversation, error: convError } = await supabase
    .from("conversations")
    .insert({ type: "direct" })
    .select()
    .single();

  if (convError) throw convError;

  // Add both participants
  const { error: partError } = await supabase
    .from("conversation_participants")
    .insert([
      { conversation_id: conversation.id, user_id: user.id },
      { conversation_id: conversation.id, user_id: userId },
    ]);

  if (partError) throw partError;

  return conversation;
}

/**
 * Get existing direct conversation with a user, or create a new one
 */
export async function getOrCreateDirectConversation(
  userId: string,
): Promise<Conversation> {
  const existing = await getDirectConversation(userId);
  if (existing) return existing;
  return createDirectConversation(userId);
}

/**
 * Get existing direct conversation with a specific user
 */
export async function getDirectConversation(
  userId: string,
): Promise<Conversation | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Find all direct conversations the current user is in
  const { data: myConversations, error: myError } = await supabase
    .from("conversation_participants")
    .select("conversation_id")
    .eq("user_id", user.id);

  if (myError) throw myError;
  if (!myConversations || myConversations.length === 0) return null;

  const myConvIds = myConversations.map((c) => c.conversation_id);

  // Find direct conversations where the other user is also a participant
  const { data: sharedConversations, error: sharedError } = await supabase
    .from("conversation_participants")
    .select(
      `
      conversation_id,
      conversation:conversations(*)
    `,
    )
    .eq("user_id", userId)
    .in("conversation_id", myConvIds);

  if (sharedError) throw sharedError;
  if (!sharedConversations || sharedConversations.length === 0) return null;

  // Find the direct conversation (not a game conversation)
  for (const sc of sharedConversations) {
    const conv = sc.conversation as unknown as Conversation;
    if (conv && conv.type === "direct") {
      return conv;
    }
  }

  return null;
}

// ============================================
// Message Functions (MSG-004)
// ============================================

/**
 * Get messages for a conversation with pagination
 * @param conversationId - The conversation ID
 * @param limit - Number of messages to fetch (default 50)
 * @param before - Cursor for pagination (fetch messages before this timestamp)
 */
export async function getMessages(
  conversationId: string,
  limit: number = 50,
  before?: string,
): Promise<MessageWithSender[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  let query = supabase
    .from("messages")
    .select(
      `
      *,
      sender:profiles(*)
    `,
    )
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (before) {
    query = query.lt("created_at", before);
  }

  const { data, error } = await query;

  if (error) throw error;
  return (data || []) as MessageWithSender[];
}

/**
 * Send a message to a conversation
 * @param conversationId - The conversation ID
 * @param content - The message content
 */
export async function sendMessage(
  conversationId: string,
  content: string,
): Promise<Message> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const trimmedContent = content.trim();
  if (!trimmedContent) throw new Error("Message content cannot be empty");

  const { data, error } = await supabase
    .from("messages")
    .insert({
      conversation_id: conversationId,
      sender_id: user.id,
      content: trimmedContent,
    })
    .select()
    .single();

  if (error) throw error;

  // Update conversation's updated_at timestamp
  await supabase
    .from("conversations")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", conversationId);

  return data;
}

/**
 * Mark a conversation as read (update last_read_at for current user)
 * @param conversationId - The conversation ID
 */
export async function updateLastRead(conversationId: string): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("conversation_participants")
    .update({ last_read_at: new Date().toISOString() })
    .eq("conversation_id", conversationId)
    .eq("user_id", user.id);

  if (error) throw error;
}

// ============================================
// Game Chat Functions (MSG-005)
// ============================================

/**
 * Get the conversation for a specific game
 * @param gameId - The game ID
 */
export async function getGameConversation(
  gameId: string,
): Promise<Conversation | null> {
  const { data, error } = await supabase
    .from("conversations")
    .select("*")
    .eq("game_id", gameId)
    .eq("type", "game")
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      // No rows returned
      return null;
    }
    throw error;
  }

  return data;
}

/**
 * Create a group chat conversation for a game
 * @param gameId - The game ID
 */
export async function createGameConversation(
  gameId: string,
): Promise<Conversation> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Create the game conversation
  const { data: conversation, error: convError } = await supabase
    .from("conversations")
    .insert({ type: "game", game_id: gameId })
    .select()
    .single();

  if (convError) throw convError;

  // Add the creator as a participant
  const { error: partError } = await supabase
    .from("conversation_participants")
    .insert({ conversation_id: conversation.id, user_id: user.id });

  if (partError) throw partError;

  return conversation;
}

/**
 * Get existing game conversation or create a new one
 * @param gameId - The game ID
 */
export async function ensureGameConversation(
  gameId: string,
): Promise<Conversation> {
  const existing = await getGameConversation(gameId);
  if (existing) return existing;
  return createGameConversation(gameId);
}

/**
 * Add a user to a conversation
 * @param conversationId - The conversation ID
 * @param userId - The user ID to add
 */
export async function addParticipant(
  conversationId: string,
  userId: string,
): Promise<void> {
  // Check if participant already exists
  const { data: existing } = await supabase
    .from("conversation_participants")
    .select("id")
    .eq("conversation_id", conversationId)
    .eq("user_id", userId)
    .single();

  if (existing) {
    // Already a participant, do nothing
    return;
  }

  const { error } = await supabase.from("conversation_participants").insert({
    conversation_id: conversationId,
    user_id: userId,
  });

  if (error) throw error;
}

/**
 * Remove a user from a conversation
 * @param conversationId - The conversation ID
 * @param userId - The user ID to remove
 */
export async function removeParticipant(
  conversationId: string,
  userId: string,
): Promise<void> {
  const { error } = await supabase
    .from("conversation_participants")
    .delete()
    .eq("conversation_id", conversationId)
    .eq("user_id", userId);

  if (error) throw error;
}
