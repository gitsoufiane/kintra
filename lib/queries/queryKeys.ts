import { ActivityType, SkillLevel } from "@/types";

// Query key factory - all keys are arrays for proper cache management
export const queryKeys = {
  // Profile keys
  profiles: {
    all: ["profiles"] as const,
    detail: (userId: string) => ["profiles", userId] as const,
    current: () => ["profiles", "current"] as const,
    gamesPlayed: () => ["profiles", "gamesPlayed"] as const,
  },

  // Games keys
  games: {
    all: ["games"] as const,
    lists: () => [...queryKeys.games.all, "list"] as const,
    list: (filters: {
      activityType?: ActivityType | null;
      maxDistance?: number;
      lat?: number;
      lng?: number;
    }) => [...queryKeys.games.lists(), filters] as const,
    details: () => [...queryKeys.games.all, "detail"] as const,
    detail: (gameId: string) => [...queryKeys.games.details(), gameId] as const,
  },

  // My Games keys (created/joined)
  myGames: {
    all: ["myGames"] as const,
    created: (userId: string) =>
      [...queryKeys.myGames.all, "created", userId] as const,
    joined: (userId: string) =>
      [...queryKeys.myGames.all, "joined", userId] as const,
    receivedRequests: (userId: string) =>
      [...queryKeys.myGames.all, "receivedRequests", userId] as const,
    sentRequests: (userId: string) =>
      [...queryKeys.myGames.all, "sentRequests", userId] as const,
  },

  // Participants keys
  participants: {
    all: ["participants"] as const,
    byGame: (gameId: string) =>
      [...queryKeys.participants.all, "game", gameId] as const,
    byUser: (userId: string) =>
      [...queryKeys.participants.all, "user", userId] as const,
    status: (gameId: string, userId: string) =>
      [...queryKeys.participants.all, "status", gameId, userId] as const,
  },

  // People discovery keys
  people: {
    all: ["people"] as const,
    lists: () => [...queryKeys.people.all, "list"] as const,
    list: (filters: {
      activityType?: ActivityType | null;
      skillLevel?: SkillLevel | null;
      maxDistance?: number;
    }) => [...queryKeys.people.lists(), filters] as const,
    details: () => [...queryKeys.people.all, "detail"] as const,
    detail: (userId: string) =>
      [...queryKeys.people.details(), userId] as const,
  },

  // Connections keys
  connections: {
    all: ["connections"] as const,
    lists: () => [...queryKeys.connections.all, "list"] as const,
    list: (status?: string) =>
      [...queryKeys.connections.lists(), status] as const,
    pending: () => [...queryKeys.connections.all, "pending"] as const,
    status: (userId: string) =>
      [...queryKeys.connections.all, "status", userId] as const,
  },

  // Conversations keys
  conversations: {
    all: ["conversations"] as const,
    list: () => [...queryKeys.conversations.all, "list"] as const,
    details: () => [...queryKeys.conversations.all, "detail"] as const,
    detail: (conversationId: string) =>
      [...queryKeys.conversations.details(), conversationId] as const,
    messages: (conversationId: string) =>
      [...queryKeys.conversations.all, "messages", conversationId] as const,
    byGame: (gameId: string) =>
      [...queryKeys.conversations.all, "game", gameId] as const,
    direct: (userId: string) =>
      [...queryKeys.conversations.all, "direct", userId] as const,
  },

  // Reports keys (Content Moderation)
  reports: {
    all: ["reports"] as const,
    list: () => [...queryKeys.reports.all, "list"] as const,
  },
} as const;

// Type helpers for query keys
export type QueryKeys = typeof queryKeys;
