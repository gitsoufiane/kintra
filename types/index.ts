export type ActivityType =
  | "bowling"
  | "tennis"
  | "pickleball"
  | "billiards"
  | "chess"
  | "hiking";

export type GameStatus = "open" | "full" | "cancelled" | "completed" | "closed";

export type ParticipantStatus = "pending" | "accepted" | "rejected";

export type SkillLevel = "beginner" | "intermediate" | "advanced";

export type ContactPreference = "in_app" | "phone" | "both";

export interface ProfileSkillLevel {
  id: string;
  profile_id: string;
  activity_type: ActivityType;
  skill_level: SkillLevel;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  phone_number: string | null;
  contact_preference: ContactPreference;
  preferred_activities: ActivityType[];
  created_at: string;
  updated_at: string;
  // Joined data
  skill_levels?: ProfileSkillLevel[];
}

export interface UpdateProfileInput {
  display_name?: string;
  avatar_url?: string | null;
  bio?: string | null;
  phone_number?: string | null;
  contact_preference?: ContactPreference;
  preferred_activities?: ActivityType[];
}

export interface UpsertSkillLevelInput {
  activity_type: ActivityType;
  skill_level: SkillLevel;
}

export interface Game {
  id: string;
  creator_id: string;
  activity_type: ActivityType;
  title: string;
  description: string | null;
  location_name: string;
  location_lat: number;
  location_lng: number;
  scheduled_at: string;
  max_players: number;
  current_players: number;
  status: GameStatus;
  created_at: string;
  updated_at: string;
  // Joined data
  creator?: Profile;
}

export interface GameParticipant {
  id: string;
  game_id: string;
  participant_id: string;
  status: ParticipantStatus;
  created_at: string;
  // Joined data
  participant?: Profile;
  game?: Game;
}

export interface CreateGameInput {
  activity_type: ActivityType;
  title: string;
  description?: string;
  location_name: string;
  location_lat: number;
  location_lng: number;
  scheduled_at: string;
  max_players: number;
}
