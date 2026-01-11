export type ActivityType =
  | "bowling"
  | "tennis"
  | "pickleball"
  | "billiards"
  | "chess"
  | "hiking";

export type GameStatus = "open" | "full" | "cancelled" | "completed";

export type ParticipantStatus = "pending" | "accepted" | "rejected";

export type SkillLevel = "beginner" | "intermediate" | "advanced";

export type ConnectionStatus = "pending" | "accepted" | "rejected" | "blocked";

export type ProfileVisibility = "public" | "connections" | "private";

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
  preferred_activities: ActivityType[];
  city: string | null;
  state: string | null;
  lat: number | null;
  lng: number | null;
  visibility: ProfileVisibility;
  created_at: string;
  updated_at: string;
  // Joined data
  skill_levels?: ProfileSkillLevel[];
}

export interface UpdateProfileInput {
  display_name?: string;
  avatar_url?: string | null;
  bio?: string | null;
  preferred_activities?: ActivityType[];
  city?: string | null;
  state?: string | null;
  lat?: number | null;
  lng?: number | null;
  visibility?: ProfileVisibility;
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
  skill_level: SkillLevel;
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
  skill_level: SkillLevel;
}

export interface PushToken {
  id: string;
  user_id: string;
  token: string;
  platform: "ios" | "android";
  created_at: string;
}

export interface Connection {
  id: string;
  requester_id: string;
  receiver_id: string;
  status: ConnectionStatus;
  created_at: string;
  updated_at: string;
  // Joined data
  requester?: Profile;
  receiver?: Profile;
}

// Messaging types
export type ConversationType = "direct" | "game";

export interface Conversation {
  id: string;
  type: ConversationType;
  game_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface ConversationParticipant {
  id: string;
  conversation_id: string;
  user_id: string;
  last_read_at: string | null;
  joined_at: string;
  // Joined data
  user?: Profile;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

export interface ConversationWithDetails extends Conversation {
  participants: ConversationParticipant[];
  last_message?: Message;
  unread_count?: number;
  // For direct conversations, the other user's profile
  other_user?: Profile;
  // For game conversations, the game details
  game?: Game;
}

export interface MessageWithSender extends Message {
  sender: Profile;
}

// Report types (Content Moderation)
export type ReportType = "game" | "profile" | "message";

export type ReportReason =
  | "inappropriate_content"
  | "spam"
  | "harassment"
  | "fake_profile"
  | "offensive_language"
  | "other";

export type ReportStatus = "pending" | "reviewed" | "resolved" | "dismissed";

export interface Report {
  id: string;
  reporter_id: string;
  report_type: ReportType;
  target_id: string;
  reason: ReportReason;
  description: string | null;
  status: ReportStatus;
  created_at: string;
  updated_at: string;
}

export interface CreateReportInput {
  report_type: ReportType;
  target_id: string;
  reason: ReportReason;
  description?: string;
}
