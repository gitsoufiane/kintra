// Profile hooks
export { useCurrentProfile, useProfile, useUpdateProfile } from "./useProfile";

// Games hooks
export { useGames, useCreateGame } from "./useGames";
export type { UseGamesOptions } from "./useGames";

// Game details hooks
export {
  useGameDetails,
  useUpdateGame,
  useDeleteGame,
  useCancelGame,
  useCompleteGame,
} from "./useGameDetails";

// My games hooks
export {
  useMyCreatedGames,
  useJoinedGames,
  useReceivedRequests,
  useSentRequests,
} from "./useMyGames";

// Participants hooks
export {
  useParticipantStatus,
  useMyParticipation,
  useGameParticipants,
  useJoinGame,
  useLeaveGame,
  useAcceptRequest,
  useRejectRequest,
  useCancelJoinRequest,
} from "./useParticipants";

// Account hooks
export { useDeleteAccount } from "./useAccount";

// People hooks
export { usePeopleNearby, useUserProfile } from "./usePeople";
export type {
  UsePeopleNearbyOptions,
  UseUserProfileOptions,
} from "./usePeople";

// Connections hooks
export {
  useConnections,
  usePendingRequests,
  useConnectionStatus,
  useSendConnection,
  useRespondToConnection,
  useCancelConnection,
  useRemoveConnection,
} from "./useConnections";
export type {
  UseConnectionsOptions,
  UseConnectionStatusOptions,
} from "./useConnections";

// Messages hooks
export {
  useConversations,
  useConversation,
  useMessages,
  useUnreadCount,
  useSendMessage,
  useCreateDirectConversation,
  useMarkAsRead,
  useEnsureGameConversation,
} from "./useMessages";

// Reports hooks (Content Moderation)
export { useCreateReport } from "./useReports";
