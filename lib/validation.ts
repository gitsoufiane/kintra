import { z } from "zod";

export const createGameSchema = z.object({
  activity_type: z.enum(
    ["bowling", "tennis", "pickleball", "billiards", "chess", "hiking"],
    { required_error: "Please select an activity" },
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
  scheduled_at: z.date({ required_error: "Please select a date and time" }),
  location_name: z
    .string()
    .min(2, "Venue name must be at least 2 characters")
    .max(100, "Venue name must be less than 100 characters"),
  location_lat: z
    .number({ required_error: "Location is required" })
    .min(-90, "Invalid latitude")
    .max(90, "Invalid latitude"),
  location_lng: z
    .number({ required_error: "Location is required" })
    .min(-180, "Invalid longitude")
    .max(180, "Invalid longitude"),
  max_players: z
    .number({ required_error: "Max players is required" })
    .min(2, "Minimum 2 players")
    .max(20, "Maximum 20 players"),
});

export type CreateGameFormData = z.infer<typeof createGameSchema>;
