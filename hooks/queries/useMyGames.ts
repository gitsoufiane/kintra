import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queries/queryKeys";
import { fetchMyCreatedGames, fetchJoinedGames } from "@/lib/queries/api/games";
import { useAuthStore } from "@/stores/authStore";

export function useMyCreatedGames() {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: queryKeys.myGames.created(user?.id || ""),
    queryFn: () => fetchMyCreatedGames(user!.id),
    enabled: !!user,
  });
}

export function useJoinedGames() {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: queryKeys.myGames.joined(user?.id || ""),
    queryFn: () => fetchJoinedGames(user!.id),
    enabled: !!user,
  });
}
