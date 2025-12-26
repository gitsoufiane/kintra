import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queries/queryKeys";
import {
  fetchGameDetails,
  updateGame,
  deleteGame,
  closeGame,
  reopenGame,
  completeGame,
  GameDetails,
} from "@/lib/queries/api/games";
import { Game } from "@/types";

export function useGameDetails(gameId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.games.detail(gameId!),
    queryFn: () => fetchGameDetails(gameId!),
    enabled: !!gameId,
  });
}

export function useUpdateGame(gameId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updates: Partial<Game>) => updateGame(gameId, updates),
    onSuccess: (updatedGame) => {
      // Update the detail cache
      queryClient.setQueryData(
        queryKeys.games.detail(gameId),
        (old: GameDetails | undefined) => {
          if (!old) return old;
          return { ...old, ...updatedGame };
        },
      );
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: queryKeys.games.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.myGames.all });
    },
  });
}

export function useDeleteGame(gameId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteGame(gameId),
    onSuccess: () => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: queryKeys.games.detail(gameId) });
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: queryKeys.games.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.myGames.all });
    },
  });
}

export function useCancelGame(gameId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => updateGame(gameId, { status: "cancelled" }),
    onSuccess: () => {
      // Update detail cache status
      queryClient.setQueryData(
        queryKeys.games.detail(gameId),
        (old: GameDetails | undefined) => {
          if (!old) return old;
          return { ...old, status: "cancelled" };
        },
      );
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: queryKeys.games.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.myGames.all });
    },
  });
}

export function useCloseGame(gameId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => closeGame(gameId),
    onSuccess: (updatedGame) => {
      queryClient.setQueryData(
        queryKeys.games.detail(gameId),
        (old: GameDetails | undefined) => {
          if (!old) return old;
          return { ...old, ...updatedGame };
        },
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.games.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.myGames.all });
    },
  });
}

export function useReopenGame(gameId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => reopenGame(gameId),
    onSuccess: (updatedGame) => {
      queryClient.setQueryData(
        queryKeys.games.detail(gameId),
        (old: GameDetails | undefined) => {
          if (!old) return old;
          return { ...old, ...updatedGame };
        },
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.games.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.myGames.all });
    },
  });
}

export function useCompleteGame(gameId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => completeGame(gameId),
    onSuccess: (updatedGame) => {
      queryClient.setQueryData(
        queryKeys.games.detail(gameId),
        (old: GameDetails | undefined) => {
          if (!old) return old;
          return { ...old, ...updatedGame };
        },
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.games.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.myGames.all });
    },
  });
}
