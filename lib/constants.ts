import { ActivityType, ProfileVisibility, SkillLevel } from "@/types";

export const ACTIVITIES: {
  type: ActivityType;
  label: string;
  emoji: string;
}[] = [
  { type: "bowling", label: "Bowling", emoji: "🎳" },
  { type: "tennis", label: "Tennis", emoji: "🎾" },
  { type: "pickleball", label: "Pickleball", emoji: "🏓" },
  { type: "billiards", label: "Billiards", emoji: "🎱" },
  { type: "chess", label: "Chess", emoji: "♟️" },
  { type: "hiking", label: "Hiking", emoji: "🥾" },
];

export const SKILL_LEVELS: {
  value: SkillLevel;
  label: string;
  description: string;
}[] = [
  { value: "beginner", label: "Beginner", description: "New to the activity" },
  {
    value: "intermediate",
    label: "Intermediate",
    description: "Some experience",
  },
  { value: "advanced", label: "Advanced", description: "Highly skilled" },
];

export const VISIBILITY_OPTIONS: {
  value: ProfileVisibility;
  label: string;
  description: string;
}[] = [
  {
    value: "public",
    label: "Public",
    description: "Anyone can find you in People discovery",
  },
  {
    value: "connections",
    label: "Connections Only",
    description: "Only your connections can see your profile",
  },
  {
    value: "private",
    label: "Private",
    description: "Hidden from People discovery",
  },
];

export const DEFAULT_MAX_PLAYERS = 2;
export const BIO_MAX_LENGTH = 500;
export const CITY_MAX_LENGTH = 100;
export const NEIGHBORHOOD_MAX_LENGTH = 100;
export const AVATAR_MAX_SIZE = 5 * 1024 * 1024; // 5MB
export const AVATAR_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
