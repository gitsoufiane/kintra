import { supabase } from "@/lib/supabase";
import {
  Profile,
  ProfileSkillLevel,
  UpdateProfileInput,
  UpsertSkillLevelInput,
  ActivityType,
} from "@/types";
import { ImagePickerAsset } from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";
import { decode } from "base64-arraybuffer";

async function getCurrentUser() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return user;
}

export async function fetchCurrentProfile(): Promise<Profile> {
  const user = await getCurrentUser();

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error) throw error;
  return data;
}

export async function fetchCurrentProfileWithSkills(): Promise<Profile> {
  const user = await getCurrentUser();

  const { data, error } = await supabase
    .from("profiles")
    .select("*, skill_levels:profile_skill_levels(*)")
    .eq("id", user.id)
    .single();

  if (error) throw error;
  return data;
}

export async function fetchProfile(userId: string): Promise<Profile> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) throw error;
  return data;
}

export async function fetchProfileWithSkills(userId: string): Promise<Profile> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*, skill_levels:profile_skill_levels(*)")
    .eq("id", userId)
    .single();

  if (error) throw error;
  return data;
}

export async function updateProfile(
  input: UpdateProfileInput,
): Promise<Profile> {
  const user = await getCurrentUser();

  const { data, error } = await supabase
    .from("profiles")
    .update({
      ...input,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function uploadAvatar(asset: ImagePickerAsset): Promise<string> {
  const user = await getCurrentUser();

  const fileExt = asset.uri.split(".").pop()?.toLowerCase() || "jpg";
  const filePath = `${user.id}/avatar.${fileExt}`;

  // Read the file as base64
  const base64 = await FileSystem.readAsStringAsync(asset.uri, {
    encoding: "base64",
  });

  // Convert base64 to ArrayBuffer
  const arrayBuffer = decode(base64);

  // Upload to Supabase Storage
  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(filePath, arrayBuffer, {
      upsert: true,
      contentType: asset.mimeType || `image/${fileExt}`,
    });

  if (uploadError) throw uploadError;

  // Get public URL
  const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);

  // Add cache-busting timestamp
  const avatarUrl = `${data.publicUrl}?t=${Date.now()}`;

  // Update profile with new avatar URL
  await updateProfile({ avatar_url: avatarUrl });

  return avatarUrl;
}

export async function deleteAvatar(): Promise<void> {
  const user = await getCurrentUser();

  // List files in user's avatar folder
  const { data: files } = await supabase.storage
    .from("avatars")
    .list(user.id, { limit: 10 });

  if (files && files.length > 0) {
    const filesToRemove = files.map((file) => `${user.id}/${file.name}`);
    await supabase.storage.from("avatars").remove(filesToRemove);
  }

  // Clear avatar URL in profile
  await updateProfile({ avatar_url: null });
}

export async function upsertSkillLevels(
  skills: UpsertSkillLevelInput[],
): Promise<ProfileSkillLevel[]> {
  const user = await getCurrentUser();

  if (skills.length === 0) return [];

  const { data, error } = await supabase
    .from("profile_skill_levels")
    .upsert(
      skills.map((s) => ({
        profile_id: user.id,
        activity_type: s.activity_type,
        skill_level: s.skill_level,
        updated_at: new Date().toISOString(),
      })),
      { onConflict: "profile_id,activity_type" },
    )
    .select();

  if (error) throw error;
  return data;
}

export async function deleteSkillLevels(
  activityTypes: ActivityType[],
): Promise<void> {
  const user = await getCurrentUser();

  if (activityTypes.length === 0) return;

  const { error } = await supabase
    .from("profile_skill_levels")
    .delete()
    .eq("profile_id", user.id)
    .in("activity_type", activityTypes);

  if (error) throw error;
}

export async function fetchGamesPlayedCount(): Promise<number> {
  const user = await getCurrentUser();

  // Count games where user is creator
  const { count: createdCount, error: createdError } = await supabase
    .from("games")
    .select("*", { count: "exact", head: true })
    .eq("creator_id", user.id);

  if (createdError) throw createdError;

  // Count games where user joined and was accepted
  const { count: joinedCount, error: joinedError } = await supabase
    .from("game_participants")
    .select("*", { count: "exact", head: true })
    .eq("participant_id", user.id)
    .eq("status", "accepted");

  if (joinedError) throw joinedError;

  return (createdCount || 0) + (joinedCount || 0);
}
