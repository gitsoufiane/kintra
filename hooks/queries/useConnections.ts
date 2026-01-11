import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queries/queryKeys";
import {
  sendConnectionRequest,
  respondToConnectionRequest,
  cancelConnectionRequest,
  getConnections,
  getPendingRequests,
  getConnectionStatus,
  removeConnection,
  ConnectionWithProfiles,
} from "@/lib/queries/api/connections";
import { getUserPushTokens } from "@/lib/queries/api/pushTokens";
import {
  sendConnectionRequestNotification,
  sendConnectionAcceptedNotification,
} from "@/lib/notifications";
import { useAuthStore } from "@/stores/authStore";
import { Connection, ConnectionStatus } from "@/types";

export interface UseConnectionsOptions {
  status?: ConnectionStatus;
  enabled?: boolean;
}

/**
 * Hook for fetching user's connections, optionally filtered by status
 */
export function useConnections(options: UseConnectionsOptions = {}) {
  const { status, enabled = true } = options;

  return useQuery({
    queryKey: queryKeys.connections.list(status),
    queryFn: () => getConnections(status),
    enabled,
    staleTime: 60 * 1000, // 1 minute
  });
}

/**
 * Hook for fetching pending connection requests received by current user
 */
export function usePendingRequests(enabled = true) {
  return useQuery({
    queryKey: queryKeys.connections.pending(),
    queryFn: () => getPendingRequests(),
    enabled,
    staleTime: 30 * 1000, // 30 seconds - check more frequently for new requests
  });
}

export interface UseConnectionStatusOptions {
  userId: string;
  enabled?: boolean;
}

/**
 * Hook for checking connection status with a specific user
 */
export function useConnectionStatus(options: UseConnectionStatusOptions) {
  const { userId, enabled = true } = options;

  return useQuery({
    queryKey: queryKeys.connections.status(userId),
    queryFn: () => getConnectionStatus(userId),
    enabled: enabled && !!userId,
    staleTime: 60 * 1000, // 1 minute
  });
}

/**
 * Hook for sending a connection request with optimistic updates
 */
export function useSendConnection() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: (receiverId: string) => sendConnectionRequest(receiverId),

    // Optimistic update - immediately show pending status
    onMutate: async (receiverId: string) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({
        queryKey: queryKeys.connections.status(receiverId),
      });

      // Snapshot previous value
      const previousStatus = queryClient.getQueryData<Connection | null>(
        queryKeys.connections.status(receiverId),
      );

      // Optimistically update to a pending connection
      queryClient.setQueryData(queryKeys.connections.status(receiverId), {
        status: "pending" as ConnectionStatus,
        // Note: This is a partial connection object for optimistic UI
      });

      return { previousStatus, receiverId };
    },

    // Rollback on error
    onError: (_err, receiverId, context) => {
      if (context?.previousStatus !== undefined) {
        queryClient.setQueryData(
          queryKeys.connections.status(receiverId),
          context.previousStatus,
        );
      }
    },

    // Send notification to receiver on success
    onSuccess: async (_data, receiverId) => {
      if (!user) return;

      try {
        const tokens = await getUserPushTokens(receiverId);
        if (tokens.length > 0) {
          // Get requester's profile for display name
          const requesterProfile = queryClient.getQueryData<{
            display_name: string;
          }>(queryKeys.profiles.current());
          const requesterName = requesterProfile?.display_name || "Someone";

          await sendConnectionRequestNotification(
            tokens[0].token,
            requesterName,
            user.id,
          );
        }
      } catch (error) {
        console.error("Failed to send connection request notification:", error);
      }
    },

    // Refetch on success/error
    onSettled: (_data, _error, receiverId) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.connections.status(receiverId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.connections.lists(),
      });
      // Invalidate people list to update connection_status
      queryClient.invalidateQueries({
        queryKey: queryKeys.people.all,
      });
    },
  });
}

/**
 * Hook for responding to a connection request (accept/reject) with optimistic updates
 */
export function useRespondToConnection() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: ({
      connectionId,
      status,
    }: {
      connectionId: string;
      status: "accepted" | "rejected";
      requesterId: string;
    }) => respondToConnectionRequest(connectionId, status),

    // Optimistic update
    onMutate: async ({ connectionId, status, requesterId }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({
        queryKey: queryKeys.connections.pending(),
      });

      // Snapshot previous pending requests
      const previousPending = queryClient.getQueryData<
        ConnectionWithProfiles[]
      >(queryKeys.connections.pending());

      // Optimistically remove from pending requests
      if (previousPending) {
        queryClient.setQueryData(
          queryKeys.connections.pending(),
          previousPending.filter((c) => c.id !== connectionId),
        );
      }

      // Update status for the requester
      queryClient.setQueryData(queryKeys.connections.status(requesterId), {
        id: connectionId,
        status,
      });

      return { previousPending, requesterId };
    },

    // Rollback on error
    onError: (_err, { requesterId }, context) => {
      if (context?.previousPending) {
        queryClient.setQueryData(
          queryKeys.connections.pending(),
          context.previousPending,
        );
      }
      // Invalidate to refetch correct status
      queryClient.invalidateQueries({
        queryKey: queryKeys.connections.status(requesterId),
      });
    },

    // Send notification on success if accepted
    onSuccess: async (_data, { status, requesterId }) => {
      if (!user || status !== "accepted") return;

      try {
        const tokens = await getUserPushTokens(requesterId);
        if (tokens.length > 0) {
          // Get acceptor's profile for display name
          const acceptorProfile = queryClient.getQueryData<{
            display_name: string;
          }>(queryKeys.profiles.current());
          const acceptorName = acceptorProfile?.display_name || "Someone";

          await sendConnectionAcceptedNotification(
            tokens[0].token,
            acceptorName,
            user.id,
          );
        }
      } catch (error) {
        console.error(
          "Failed to send connection accepted notification:",
          error,
        );
      }
    },

    // Refetch on success/error
    onSettled: (_data, _error, { requesterId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.connections.pending(),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.connections.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.connections.status(requesterId),
      });
      // Invalidate people list to update connection_status
      queryClient.invalidateQueries({
        queryKey: queryKeys.people.all,
      });
    },
  });
}

/**
 * Hook for canceling a pending connection request
 */
export function useCancelConnection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      connectionId,
    }: {
      connectionId: string;
      receiverId: string;
    }) => cancelConnectionRequest(connectionId),

    // Optimistic update
    onMutate: async ({ receiverId }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({
        queryKey: queryKeys.connections.status(receiverId),
      });

      // Snapshot previous value
      const previousStatus = queryClient.getQueryData<Connection | null>(
        queryKeys.connections.status(receiverId),
      );

      // Optimistically set to null (no connection)
      queryClient.setQueryData(queryKeys.connections.status(receiverId), null);

      return { previousStatus, receiverId };
    },

    // Rollback on error
    onError: (_err, { receiverId }, context) => {
      if (context?.previousStatus !== undefined) {
        queryClient.setQueryData(
          queryKeys.connections.status(receiverId),
          context.previousStatus,
        );
      }
    },

    // Refetch on success/error
    onSettled: (_data, _error, { receiverId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.connections.status(receiverId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.connections.lists(),
      });
      // Invalidate people list to update connection_status
      queryClient.invalidateQueries({
        queryKey: queryKeys.people.all,
      });
    },
  });
}

/**
 * Hook for removing a connection (unfriend)
 */
export function useRemoveConnection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      connectionId,
    }: {
      connectionId: string;
      otherUserId: string;
    }) => removeConnection(connectionId),

    // Optimistic update
    onMutate: async ({ otherUserId }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({
        queryKey: queryKeys.connections.status(otherUserId),
      });
      await queryClient.cancelQueries({
        queryKey: queryKeys.connections.lists(),
      });

      // Snapshot previous values
      const previousStatus = queryClient.getQueryData<Connection | null>(
        queryKeys.connections.status(otherUserId),
      );
      const previousConnections = queryClient.getQueryData<
        ConnectionWithProfiles[]
      >(queryKeys.connections.list("accepted"));

      // Optimistically set status to null
      queryClient.setQueryData(queryKeys.connections.status(otherUserId), null);

      // Optimistically remove from accepted connections list
      if (previousConnections) {
        queryClient.setQueryData(
          queryKeys.connections.list("accepted"),
          previousConnections.filter(
            (c) =>
              c.requester_id !== otherUserId && c.receiver_id !== otherUserId,
          ),
        );
      }

      return { previousStatus, previousConnections, otherUserId };
    },

    // Rollback on error
    onError: (_err, { otherUserId }, context) => {
      if (context?.previousStatus !== undefined) {
        queryClient.setQueryData(
          queryKeys.connections.status(otherUserId),
          context.previousStatus,
        );
      }
      if (context?.previousConnections) {
        queryClient.setQueryData(
          queryKeys.connections.list("accepted"),
          context.previousConnections,
        );
      }
    },

    // Refetch on success/error
    onSettled: (_data, _error, { otherUserId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.connections.status(otherUserId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.connections.lists(),
      });
      // Invalidate people list to update connection_status
      queryClient.invalidateQueries({
        queryKey: queryKeys.people.all,
      });
    },
  });
}
