import {
  useQuery,
  useInfiniteQuery,
  useQueryClient,
  useMutation,
  InfiniteData,
} from "@tanstack/react-query";
import { queryKeys } from "@/lib/queries/queryKeys";
import {
  getConversations,
  getConversation,
  getMessages,
  sendMessage,
  createDirectConversation,
  getOrCreateDirectConversation,
  updateLastRead,
  ensureGameConversation,
} from "@/lib/queries/api/messages";
import { getUserPushTokens } from "@/lib/queries/api/pushTokens";
import { sendNewMessageNotification } from "@/lib/notifications";
import {
  ConversationWithDetails,
  MessageWithSender,
  Conversation,
} from "@/types";
import { useAuthStore } from "@/stores/authStore";

// ============================================
// Query Hooks (MSG-006)
// ============================================

/**
 * Hook for fetching all conversations for the current user
 */
export function useConversations(enabled = true) {
  return useQuery({
    queryKey: queryKeys.conversations.list(),
    queryFn: () => getConversations(),
    enabled,
    staleTime: 30 * 1000, // 30 seconds
  });
}

/**
 * Hook for fetching a single conversation with participants
 */
export function useConversation(id: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.conversations.detail(id),
    queryFn: () => getConversation(id),
    enabled: enabled && !!id,
    staleTime: 60 * 1000, // 1 minute
  });
}

/**
 * Hook for fetching messages with infinite scroll pagination
 */
export function useMessages(conversationId: string, enabled = true) {
  return useInfiniteQuery({
    queryKey: queryKeys.conversations.messages(conversationId),
    queryFn: ({ pageParam }) =>
      getMessages(conversationId, 50, pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage: MessageWithSender[]) => {
      // If we got fewer than 50 messages, we've reached the end
      if (lastPage.length < 50) return undefined;
      // Use the oldest message's created_at as the cursor for the next page
      const oldest = lastPage[lastPage.length - 1];
      return oldest?.created_at;
    },
    enabled: enabled && !!conversationId,
    staleTime: 30 * 1000, // 30 seconds
  });
}

/**
 * Hook for getting total unread message count across all conversations
 */
export function useUnreadCount(enabled = true) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: [...queryKeys.conversations.all, "unreadCount"],
    queryFn: async () => {
      // Try to get from cached conversations first
      const cachedConversations = queryClient.getQueryData<
        ConversationWithDetails[]
      >(queryKeys.conversations.list());

      if (cachedConversations) {
        return cachedConversations.reduce(
          (total, conv) => total + (conv.unread_count || 0),
          0,
        );
      }

      // Otherwise fetch conversations and calculate
      const conversations = await getConversations();
      return conversations.reduce(
        (total, conv) => total + (conv.unread_count || 0),
        0,
      );
    },
    enabled,
    staleTime: 30 * 1000, // 30 seconds
  });
}

// ============================================
// Mutation Hooks (MSG-007)
// ============================================

/**
 * Hook for sending a message with optimistic update
 */
export function useSendMessage(conversationId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: (content: string) => sendMessage(conversationId, content),

    onMutate: async (content: string) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({
        queryKey: queryKeys.conversations.messages(conversationId),
      });

      // Snapshot previous messages
      const previousMessages = queryClient.getQueryData<
        InfiniteData<MessageWithSender[]>
      >(queryKeys.conversations.messages(conversationId));

      // Only do optimistic update if we have user info
      if (user && previousMessages) {
        // Create optimistic message
        const optimisticMessage: MessageWithSender = {
          id: `temp-${Date.now()}`,
          conversation_id: conversationId,
          sender_id: user.id,
          content: content.trim(),
          created_at: new Date().toISOString(),
          sender: {
            id: user.id,
            display_name: user.user_metadata?.display_name || "You",
            avatar_url: user.user_metadata?.avatar_url || null,
            bio: null,
            preferred_activities: [],
            city: null,
            state: null,
            lat: null,
            lng: null,
            visibility: "public",
            created_at: "",
            updated_at: "",
          },
        };

        // Optimistically add message to the beginning of the first page
        queryClient.setQueryData<InfiniteData<MessageWithSender[]>>(
          queryKeys.conversations.messages(conversationId),
          {
            ...previousMessages,
            pages: previousMessages.pages.map((page, index) =>
              index === 0 ? [optimisticMessage, ...page] : page,
            ),
          },
        );
      }

      return { previousMessages };
    },

    onError: (_err, _content, context) => {
      // Rollback on error
      if (context?.previousMessages) {
        queryClient.setQueryData(
          queryKeys.conversations.messages(conversationId),
          context.previousMessages,
        );
      }
    },

    // Send notification to other participants
    onSuccess: async (_data, content) => {
      if (!user) return;

      try {
        // Get the conversation to find other participants
        const conversation = queryClient.getQueryData<ConversationWithDetails>(
          queryKeys.conversations.detail(conversationId),
        );

        if (!conversation?.participants) return;

        // Get other participant user IDs (exclude sender)
        const otherParticipantIds = conversation.participants
          .filter((p) => p.user_id !== user.id)
          .map((p) => p.user_id);

        if (otherParticipantIds.length === 0) return;

        // Collect push tokens for all other participants
        const allTokens: string[] = [];
        for (const participantId of otherParticipantIds) {
          const tokens = await getUserPushTokens(participantId);
          allTokens.push(...tokens.map((t) => t.token));
        }

        if (allTokens.length > 0) {
          // Get sender's display name
          const senderProfile = queryClient.getQueryData<{ display_name: string }>(
            queryKeys.profiles.current(),
          );
          const senderName = senderProfile?.display_name || "Someone";

          await sendNewMessageNotification(
            allTokens,
            senderName,
            content,
            conversationId,
            user.id,
          );
        }
      } catch (error) {
        console.error("Failed to send new message notification:", error);
      }
    },

    onSettled: () => {
      // Refetch messages to get the real message from server
      queryClient.invalidateQueries({
        queryKey: queryKeys.conversations.messages(conversationId),
      });
      // Update conversation list to show latest message
      queryClient.invalidateQueries({
        queryKey: queryKeys.conversations.list(),
      });
      // Update unread count
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.conversations.all, "unreadCount"],
      });
    },
  });
}

/**
 * Hook for creating a direct conversation
 */
export function useCreateDirectConversation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => getOrCreateDirectConversation(userId),

    onSuccess: (conversation: Conversation) => {
      // Invalidate conversations list to include the new conversation
      queryClient.invalidateQueries({
        queryKey: queryKeys.conversations.list(),
      });
      // Set the conversation detail in cache
      queryClient.setQueryData(
        queryKeys.conversations.detail(conversation.id),
        conversation,
      );
    },
  });
}

/**
 * Hook for marking a conversation as read
 */
export function useMarkAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (conversationId: string) => updateLastRead(conversationId),

    onMutate: async (conversationId: string) => {
      // Optimistically update the unread count to 0 for this conversation
      await queryClient.cancelQueries({
        queryKey: queryKeys.conversations.list(),
      });

      const previousConversations = queryClient.getQueryData<
        ConversationWithDetails[]
      >(queryKeys.conversations.list());

      if (previousConversations) {
        queryClient.setQueryData<ConversationWithDetails[]>(
          queryKeys.conversations.list(),
          previousConversations.map((conv) =>
            conv.id === conversationId ? { ...conv, unread_count: 0 } : conv,
          ),
        );
      }

      return { previousConversations };
    },

    onError: (_err, _conversationId, context) => {
      if (context?.previousConversations) {
        queryClient.setQueryData(
          queryKeys.conversations.list(),
          context.previousConversations,
        );
      }
    },

    onSettled: () => {
      // Refetch to ensure accuracy
      queryClient.invalidateQueries({
        queryKey: queryKeys.conversations.list(),
      });
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.conversations.all, "unreadCount"],
      });
    },
  });
}

/**
 * Hook for getting or creating a game conversation
 */
export function useEnsureGameConversation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (gameId: string) => ensureGameConversation(gameId),

    onSuccess: (conversation: Conversation) => {
      // Invalidate conversations list to include the new conversation
      queryClient.invalidateQueries({
        queryKey: queryKeys.conversations.list(),
      });
      // Set the conversation detail in cache
      queryClient.setQueryData(
        queryKeys.conversations.detail(conversation.id),
        conversation,
      );
    },
  });
}
