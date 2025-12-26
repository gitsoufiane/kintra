import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queries/queryKeys";
import { fetchMyCreatedGames, fetchJoinedGames } from "@/lib/queries/api/games";
import { fetchReceivedRequests } from "@/lib/queries/api/participants";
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

export function useReceivedRequests() {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: queryKeys.myGames.receivedRequests(user?.id || ""),
    queryFn: () => fetchReceivedRequests(user!.id),
    enabled: !!user,
  });
}

/**
 * Fetch games the user has requested to join (sent join requests)
 * Returns pending, accepted, and rejected requests
 */
export function useSentRequests() {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: queryKeys.myGames.sentRequests(user?.id || ""),
    queryFn: () => fetchJoinedGames(user!.id),
    enabled: !!user,
  });
}
