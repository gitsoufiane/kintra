import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queries/queryKeys";
import {
  fetchGames,
  createGame,
  FetchGamesParams,
  GameWithDistance,
} from "@/lib/queries/api/games";
import { CreateGameInput, ActivityType } from "@/types";

export interface UseGamesOptions {
  userLat: number;
  userLng: number;
  activityType?: ActivityType | null;
  maxDistance: number;
  enabled?: boolean;
}

export function useGames(options: UseGamesOptions) {
  const {
    userLat,
    userLng,
    activityType,
    maxDistance,
    enabled = true,
  } = options;

  return useQuery({
    queryKey: queryKeys.games.list({
      activityType,
      maxDistance,
      lat: userLat,
      lng: userLng,
    }),
    queryFn: () => fetchGames({ userLat, userLng, activityType, maxDistance }),
    enabled: enabled && userLat !== 0 && userLng !== 0, // Only fetch with valid location
    staleTime: 60 * 1000, // Games list can be stale for 1 minute
  });
}

export function useCreateGame() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateGameInput) => createGame(input),
    onSuccess: () => {
      // Invalidate all game lists to refetch
      queryClient.invalidateQueries({ queryKey: queryKeys.games.lists() });
      // Invalidate my created games
      queryClient.invalidateQueries({ queryKey: queryKeys.myGames.all });
    },
  });
}
