import { ActivityType, SkillLevel, ContactPreference } from "@/types";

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

export const CONTACT_PREFERENCES: {
  value: ContactPreference;
  label: string;
}[] = [
  { value: "in_app", label: "In-app only" },
  { value: "phone", label: "Phone" },
  { value: "both", label: "Both" },
];

export const DEFAULT_MAX_PLAYERS = 2;
export const BIO_MAX_LENGTH = 500;
export const CITY_MAX_LENGTH = 100;
export const NEIGHBORHOOD_MAX_LENGTH = 100;
export const AVATAR_MAX_SIZE = 5 * 1024 * 1024; // 5MB
export const AVATAR_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
