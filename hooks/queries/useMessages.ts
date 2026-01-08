import {
  useQuery,
  useInfiniteQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { queryKeys } from "@/lib/queries/queryKeys";
import {
  getConversations,
  getConversation,
  getMessages,
} from "@/lib/queries/api/messages";
import { ConversationWithDetails, MessageWithSender } from "@/types";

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
