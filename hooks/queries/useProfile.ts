import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/queries/queryKeys";
import {
  fetchCurrentProfile,
  fetchCurrentProfileWithSkills,
  fetchProfile,
  fetchProfileWithSkills,
  updateProfile,
  uploadAvatar,
  deleteAvatar,
  upsertSkillLevels,
  deleteSkillLevels,
  fetchGamesPlayedCount,
} from "@/lib/queries/api/profiles";
import { useAuthStore } from "@/stores/authStore";
import {
  Profile,
  UpdateProfileInput,
  UpsertSkillLevelInput,
  ActivityType,
} from "@/types";
import { ImagePickerAsset } from "expo-image-picker";

// Hook for current user's profile (without skill levels)
export function useCurrentProfile() {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: queryKeys.profiles.current(),
    queryFn: fetchCurrentProfile,
    enabled: !!user,
  });
}

// Hook for current user's profile with skill levels
export function useCurrentProfileWithSkills() {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: [...queryKeys.profiles.current(), "skills"],
    queryFn: fetchCurrentProfileWithSkills,
    enabled: !!user,
  });
}

// Hook for any user's profile
export function useProfile(userId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.profiles.detail(userId!),
    queryFn: () => fetchProfile(userId!),
    enabled: !!userId,
  });
}

// Hook for any user's profile with skill levels
export function useProfileWithSkills(userId: string | undefined) {
  return useQuery({
    queryKey: [...queryKeys.profiles.detail(userId!), "skills"],
    queryFn: () => fetchProfileWithSkills(userId!),
    enabled: !!userId,
  });
}

// Mutation hook for updating profile
export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateProfileInput) => updateProfile(input),
    onSuccess: (updatedProfile) => {
      // Update both current profile and detail cache
      queryClient.setQueryData(queryKeys.profiles.current(), updatedProfile);
      queryClient.setQueryData(
        queryKeys.profiles.detail(updatedProfile.id),
        updatedProfile,
      );
      // Also invalidate skills queries to refresh
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.profiles.current(), "skills"],
      });
    },
  });
}

// Mutation hook for uploading avatar
export function useUploadAvatar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (asset: ImagePickerAsset) => uploadAvatar(asset),
    onSuccess: (avatarUrl) => {
      // Update current profile cache with new avatar URL
      queryClient.setQueryData(
        queryKeys.profiles.current(),
        (old: Profile | undefined) =>
          old ? { ...old, avatar_url: avatarUrl } : old,
      );
      // Invalidate skills query too
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.profiles.current(), "skills"],
      });
    },
  });
}

// Mutation hook for deleting avatar
export function useDeleteAvatar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAvatar,
    onSuccess: () => {
      // Update current profile cache to remove avatar URL
      queryClient.setQueryData(
        queryKeys.profiles.current(),
        (old: Profile | undefined) =>
          old ? { ...old, avatar_url: null } : old,
      );
      // Invalidate skills query too
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.profiles.current(), "skills"],
      });
    },
  });
}

// Mutation hook for upserting skill levels
export function useUpsertSkillLevels() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (skills: UpsertSkillLevelInput[]) => upsertSkillLevels(skills),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.profiles.current(), "skills"],
      });
    },
  });
}

// Mutation hook for deleting skill levels
export function useDeleteSkillLevels() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (activityTypes: ActivityType[]) =>
      deleteSkillLevels(activityTypes),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...queryKeys.profiles.current(), "skills"],
      });
    },
  });
}

// Hook for games played count
export function useGamesPlayedCount() {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: queryKeys.profiles.gamesPlayed(),
    queryFn: fetchGamesPlayedCount,
    enabled: !!user,
  });
}
