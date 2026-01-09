import { z } from "zod";

export const createGameSchema = z.object({
  activity_type: z.enum(
    ["bowling", "tennis", "pickleball", "billiards", "chess", "hiking"],
    {
      error: (issue) =>
        issue.input === undefined
          ? "Please select an activity"
          : "Invalid activity type",
    },
  ),
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be less than 100 characters"),
  description: z
    .string()
    .max(500, "Description must be less than 500 characters")
    .optional()
    .or(z.literal("")),
  scheduled_at: z.date({
    error: (issue) =>
      issue.input === undefined
        ? "Please select a date and time"
        : "Invalid date",
  }),
  location_name: z
    .string()
    .min(2, "Venue name must be at least 2 characters")
    .max(100, "Venue name must be less than 100 characters"),
  location_lat: z
    .number({
      error: (issue) =>
        issue.input === undefined ? "Location is required" : "Invalid latitude",
    })
    .min(-90, "Invalid latitude")
    .max(90, "Invalid latitude"),
  location_lng: z
    .number({
      error: (issue) =>
        issue.input === undefined
          ? "Location is required"
          : "Invalid longitude",
    })
    .min(-180, "Invalid longitude")
    .max(180, "Invalid longitude"),
  max_players: z
    .number({
      error: (issue) =>
        issue.input === undefined
          ? "Max players is required"
          : "Invalid number",
    })
    .min(2, "Minimum 2 players")
    .max(20, "Maximum 20 players"),
  skill_level: z.enum(["beginner", "intermediate", "advanced"], {
    error: (issue) =>
      issue.input === undefined
        ? "Please select a skill level"
        : "Invalid skill level",
  }),
});

export type CreateGameFormData = z.infer<typeof createGameSchema>;

// Alias for testing convenience
export const gameSchema = createGameSchema;

export const messageSchema = z.object({
  content: z
    .string()
    .min(1, "Message cannot be empty")
    .max(1000, "Message too long (max 1000 characters)"),
});

export type MessageFormData = z.infer<typeof messageSchema>;
