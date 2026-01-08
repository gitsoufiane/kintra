import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queries/queryKeys";
import {
  fetchPeopleNearby,
  fetchUserProfile,
  FetchPeopleParams,
  UserWithDistance,
} from "@/lib/queries/api/people";
import { ActivityType, SkillLevel, Profile } from "@/types";

export interface UsePeopleNearbyOptions {
  userLat: number;
  userLng: number;
  activityType?: ActivityType | null;
  skillLevel?: SkillLevel | null;
  maxDistance: number;
  enabled?: boolean;
}

/**
 * Hook to fetch people nearby with optional filters
 */
export function usePeopleNearby(options: UsePeopleNearbyOptions) {
  const {
    userLat,
    userLng,
    activityType,
    skillLevel,
    maxDistance,
    enabled = true,
  } = options;

  return useQuery<UserWithDistance[], Error>({
    queryKey: queryKeys.people.list({
      activityType,
      skillLevel,
      maxDistance,
    }),
    queryFn: () =>
      fetchPeopleNearby({
        userLat,
        userLng,
        activityType,
        skillLevel,
        maxDistance,
      }),
    enabled: enabled && userLat !== 0 && userLng !== 0, // Only fetch with valid location
    staleTime: 60 * 1000, // People list can be stale for 1 minute
  });
}

export interface UseUserProfileOptions {
  userId: string;
  enabled?: boolean;
}

/**
 * Hook to fetch a single user's profile
 */
export function useUserProfile(options: UseUserProfileOptions) {
  const { userId, enabled = true } = options;

  return useQuery<Profile, Error>({
    queryKey: queryKeys.people.detail(userId),
    queryFn: () => fetchUserProfile(userId),
    enabled: enabled && !!userId,
    staleTime: 5 * 60 * 1000, // User profile can be stale for 5 minutes
  });
}
