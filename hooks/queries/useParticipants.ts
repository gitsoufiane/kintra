import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queries/queryKeys";
import {
  joinGame,
  leaveGame,
  acceptRequest,
  rejectRequest,
  getParticipantStatus,
  fetchGameParticipants,
  getMyParticipation,
  cancelJoinRequest,
} from "@/lib/queries/api/participants";
import { GameDetails } from "@/lib/queries/api/games";
import { getUserPushTokens } from "@/lib/queries/api/pushTokens";
import {
  ensureGameConversation,
  addParticipant,
  removeParticipant,
  getGameConversation,
} from "@/lib/queries/api/messages";
import {
  sendAcceptedNotification,
  sendJoinRequestNotification,
  scheduleGameReminder,
} from "@/lib/notifications";
import { useAuthStore } from "@/stores/authStore";
import { ParticipantStatus } from "@/types";

// Hook for checking current user's status in a game
export function useParticipantStatus(gameId: string | undefined) {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: queryKeys.participants.status(gameId!, user?.id || ""),
    queryFn: () => getParticipantStatus(gameId!, user!.id),
    enabled: !!gameId && !!user,
  });
}

// Hook for fetching current user's participation record
export function useMyParticipation(gameId: string | undefined) {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: [...queryKeys.participants.byGame(gameId!), "my"],
    queryFn: () => getMyParticipation(gameId!),
    enabled: !!gameId && !!user,
  });
}

// Hook for fetching all participants of a game
export function useGameParticipants(gameId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.participants.byGame(gameId!),
    queryFn: () => fetchGameParticipants(gameId!),
    enabled: !!gameId,
  });
}

// Join game with optimistic update
export function useJoinGame(gameId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: () => joinGame({ gameId }),

    // Optimistic update
    onMutate: async () => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({
        queryKey: queryKeys.participants.status(gameId, user!.id),
      });

      // Snapshot previous value
      const previousStatus = queryClient.getQueryData<ParticipantStatus | null>(
        queryKeys.participants.status(gameId, user!.id),
      );

      // Optimistically update to pending
      queryClient.setQueryData(
        queryKeys.participants.status(gameId, user!.id),
        "pending" as ParticipantStatus,
      );

      return { previousStatus };
    },

    // Rollback on error
    onError: (_err, _variables, context) => {
      if (context?.previousStatus !== undefined) {
        queryClient.setQueryData(
          queryKeys.participants.status(gameId, user!.id),
          context.previousStatus,
        );
      }
    },

    // Send notification to host on success
    onSuccess: async () => {
      if (!user) return;

      const gameDetails = queryClient.getQueryData<GameDetails>(
        queryKeys.games.detail(gameId),
      );

      if (gameDetails && gameDetails.creator_id !== user.id) {
        try {
          // Get host's push token
          const tokens = await getUserPushTokens(gameDetails.creator_id);
          if (tokens.length > 0) {
            // Get requester's profile for display name
            const requesterProfile = queryClient.getQueryData<{ display_name: string }>(
              queryKeys.profiles.current(),
            );
            const requesterName = requesterProfile?.display_name || "Someone";

            await sendJoinRequestNotification(
              tokens[0].token,
              requesterName,
              gameDetails.title,
              gameId,
              user.id,
            );
          }
        } catch (error) {
          console.error("Failed to send join request notification:", error);
        }
      }
    },

    // Refetch on success
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.participants.status(gameId, user!.id),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.games.detail(gameId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.myGames.all,
      });
    },
  });
}

// Leave game with optimistic update
export function useLeaveGame(gameId: string, participantId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: async () => {
      const result = await leaveGame(participantId);

      // Remove user from game conversation if they're in it
      if (user) {
        try {
          const conversation = await getGameConversation(gameId);
          if (conversation) {
            await removeParticipant(conversation.id, user.id);
          }
        } catch (error) {
          console.error("Failed to remove from game conversation:", error);
        }
      }

      return result;
    },

    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.participants.status(gameId, user!.id),
      });

      const previousStatus = queryClient.getQueryData<ParticipantStatus | null>(
        queryKeys.participants.status(gameId, user!.id),
      );

      // Optimistically set to null (not in game)
      queryClient.setQueryData(
        queryKeys.participants.status(gameId, user!.id),
        null,
      );

      return { previousStatus };
    },

    onError: (_err, _variables, context) => {
      if (context?.previousStatus !== undefined) {
        queryClient.setQueryData(
          queryKeys.participants.status(gameId, user!.id),
          context.previousStatus,
        );
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.participants.byGame(gameId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.games.detail(gameId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.myGames.all });
    },
  });
}

// Accept request (creator action)
export function useAcceptRequest(gameId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: ({
      participantId,
      participantUserId,
    }: {
      participantId: string;
      participantUserId: string;
    }) => acceptRequest(participantId, gameId),

    // Optimistic update on game details
    onMutate: async ({ participantId }) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.games.detail(gameId),
      });

      const previousGame = queryClient.getQueryData<GameDetails>(
        queryKeys.games.detail(gameId),
      );

      if (previousGame) {
        queryClient.setQueryData(queryKeys.games.detail(gameId), {
          ...previousGame,
          current_players: previousGame.current_players + 1,
          participants: previousGame.participants.map((p) =>
            p.id === participantId ? { ...p, status: "accepted" as const } : p,
          ),
        });
      }

      return { previousGame };
    },

    onError: (_err, _variables, context) => {
      if (context?.previousGame) {
        queryClient.setQueryData(
          queryKeys.games.detail(gameId),
          context.previousGame,
        );
      }
    },

    onSuccess: async (_data, { participantUserId }) => {
      // Send push notification to the accepted player
      const gameDetails = queryClient.getQueryData<GameDetails>(
        queryKeys.games.detail(gameId),
      );

      if (gameDetails && participantUserId) {
        try {
          const tokens = await getUserPushTokens(participantUserId);
          if (tokens.length > 0) {
            await sendAcceptedNotification(
              tokens[0].token,
              gameDetails.title,
              gameId,
            );
          }

          // Schedule local reminder 1 hour before game
          await scheduleGameReminder(gameDetails);

          // Add participant to game conversation
          const conversation = await ensureGameConversation(gameId);
          await addParticipant(conversation.id, participantUserId);
        } catch (error) {
          console.error("Failed to send acceptance notification:", error);
        }
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.games.detail(gameId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.participants.byGame(gameId),
      });
      // Invalidate received requests list
      if (user) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.myGames.receivedRequests(user.id),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.myGames.created(user.id),
        });
      }
    },
  });
}

// Reject request (creator action)
export function useRejectRequest(gameId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: async ({
      participantId,
      participantUserId,
    }: {
      participantId: string;
      participantUserId: string;
    }) => {
      const result = await rejectRequest(participantId);

      // Remove participant from game conversation if they're in it
      try {
        const conversation = await getGameConversation(gameId);
        if (conversation) {
          await removeParticipant(conversation.id, participantUserId);
        }
      } catch (error) {
        console.error("Failed to remove from game conversation:", error);
      }

      return result;
    },

    onMutate: async ({ participantId }) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.games.detail(gameId),
      });

      const previousGame = queryClient.getQueryData<GameDetails>(
        queryKeys.games.detail(gameId),
      );

      if (previousGame) {
        queryClient.setQueryData(queryKeys.games.detail(gameId), {
          ...previousGame,
          participants: previousGame.participants.map((p) =>
            p.id === participantId ? { ...p, status: "rejected" as const } : p,
          ),
        });
      }

      return { previousGame };
    },

    onError: (_err, _variables, context) => {
      if (context?.previousGame) {
        queryClient.setQueryData(
          queryKeys.games.detail(gameId),
          context.previousGame,
        );
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.games.detail(gameId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.participants.byGame(gameId),
      });
      // Invalidate received requests list
      if (user) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.myGames.receivedRequests(user.id),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.myGames.created(user.id),
        });
      }
    },
  });
}

// Cancel a pending join request (requester action)
export function useCancelJoinRequest() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: (participantId: string) => cancelJoinRequest(participantId),

    onSuccess: () => {
      if (user) {
        // Invalidate sent requests list
        queryClient.invalidateQueries({
          queryKey: queryKeys.myGames.sentRequests(user.id),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.myGames.joined(user.id),
        });
      }
    },
  });
}
