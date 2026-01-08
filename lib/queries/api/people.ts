import { supabase } from "@/lib/supabase";
import { Profile, ActivityType, SkillLevel, ConnectionStatus } from "@/types";
import { getDistanceKm } from "@/lib/location";

export interface UserWithDistance extends Profile {
  distance: number;
  connection_status?: ConnectionStatus | null;
}

export interface FetchPeopleParams {
  userLat: number;
  userLng: number;
  activityType?: ActivityType | null;
  skillLevel?: SkillLevel | null;
  maxDistance: number;
}

/**
 * Fetch people nearby with optional filters for activity type and skill level.
 * Excludes the current user and only returns users with location data.
 * Respects visibility settings:
 * - 'private' profiles are hidden from everyone
 * - 'connections' profiles are only visible to their connections
 * - 'public' profiles are visible to everyone
 */
export async function fetchPeopleNearby(
  params: FetchPeopleParams,
): Promise<UserWithDistance[]> {
  const { userLat, userLng, activityType, skillLevel, maxDistance } = params;

  // Get current user to exclude self
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Fetch user's accepted connections to filter 'connections' visibility profiles
  const { data: connections } = await supabase
    .from("connections")
    .select("requester_id, receiver_id")
    .eq("status", "accepted")
    .or(`requester_id.eq.${user.id},receiver_id.eq.${user.id}`);

  // Build set of connected user IDs for fast lookup
  const connectedUserIds = new Set<string>();
  (connections || []).forEach((conn) => {
    if (conn.requester_id === user.id) {
      connectedUserIds.add(conn.receiver_id);
    } else {
      connectedUserIds.add(conn.requester_id);
    }
  });

  // Fetch profiles with skill levels, excluding private profiles
  let query = supabase
    .from("profiles")
    .select(
      `
      *,
      skill_levels:profile_skill_levels(*)
    `,
    )
    .neq("id", user.id) // Exclude self
    .neq("visibility", "private") // Exclude private profiles
    .not("lat", "is", null) // Only users with location
    .not("lng", "is", null);

  // Filter by activity type if specified
  if (activityType) {
    query = query.contains("preferred_activities", [activityType]);
  }

  const { data: profiles, error } = await query;
  if (error) throw error;

  // Calculate distance and filter by max distance
  let usersWithDistance = (profiles || [])
    .filter(
      (profile): profile is Profile & { lat: number; lng: number } =>
        profile.lat !== null && profile.lng !== null,
    )
    // Filter 'connections' visibility profiles to only show to connected users
    .filter((profile) => {
      if (profile.visibility === "connections") {
        return connectedUserIds.has(profile.id);
      }
      return true; // 'public' profiles are visible to everyone
    })
    .map((profile) => ({
      ...profile,
      distance: getDistanceKm(userLat, userLng, profile.lat, profile.lng),
    }))
    .filter((user) => user.distance <= maxDistance)
    .sort((a, b) => a.distance - b.distance);

  // Filter by skill level if both activity and skill are specified
  if (skillLevel && activityType) {
    usersWithDistance = usersWithDistance.filter((user) =>
      user.skill_levels?.some(
        (sl) =>
          sl.activity_type === activityType && sl.skill_level === skillLevel,
      ),
    );
  }

  return usersWithDistance;
}

/**
 * Fetch a single user's profile by ID
 */
export async function fetchUserProfile(userId: string): Promise<Profile> {
  const { data, error } = await supabase
    .from("profiles")
    .select(
      `
      *,
      skill_levels:profile_skill_levels(*)
    `,
    )
    .eq("id", userId)
    .single();

  if (error) throw error;
  return data;
}
