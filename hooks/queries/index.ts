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
  useCloseGame,
  useReopenGame,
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
