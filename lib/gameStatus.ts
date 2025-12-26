import {
  parseISO,
  isPast,
  differenceInMinutes,
  differenceInHours,
  differenceInDays,
} from "date-fns";
import { Game, GameStatus } from "@/types";

/**
 * Display status extends GameStatus to include computed "past" status
 * for games that have passed their scheduled time but aren't explicitly completed
 */
export type DisplayGameStatus = GameStatus;

/**
 * Compute the display status for a game
 * - If scheduled_at is in the past and status is not cancelled/completed, show as "completed"
 * - Otherwise show the actual database status
 */
export function getDisplayStatus(game: Game): DisplayGameStatus {
  if (game.status === "cancelled" || game.status === "completed") {
    return game.status;
  }

  const scheduledAt = parseISO(game.scheduled_at);

  // Auto-complete past games that aren't cancelled/completed
  if (isPast(scheduledAt)) {
    return "completed";
  }

  return game.status;
}

/**
 * Time remaining variant for styling
 */
export type TimeRemainingVariant = "upcoming" | "imminent" | "now" | "past";

/**
 * Get time remaining/elapsed label for a game
 * Returns: "Starts in 2 hours", "Starting soon", "Happening now", "Ended 30 min ago", etc.
 */
export function getTimeRemainingLabel(scheduledAt: string): {
  label: string;
  variant: TimeRemainingVariant;
} {
  const scheduled = parseISO(scheduledAt);
  const now = new Date();
  const diffMinutes = differenceInMinutes(scheduled, now);
  const diffHours = differenceInHours(scheduled, now);
  const diffDays = differenceInDays(scheduled, now);

  // Past events
  if (diffMinutes < -60) {
    const hoursAgo = Math.abs(diffHours);
    if (hoursAgo >= 24) {
      const daysAgo = Math.abs(diffDays);
      return {
        label: daysAgo === 1 ? "Ended 1 day ago" : `Ended ${daysAgo} days ago`,
        variant: "past",
      };
    }
    return {
      label:
        hoursAgo === 1 ? "Ended 1 hour ago" : `Ended ${hoursAgo} hours ago`,
      variant: "past",
    };
  }

  if (diffMinutes < 0) {
    const minsAgo = Math.abs(diffMinutes);
    if (minsAgo <= 15) {
      return { label: "Happening now", variant: "now" };
    }
    return { label: `Ended ${minsAgo} min ago`, variant: "past" };
  }

  // Future events
  if (diffMinutes <= 30) {
    return { label: "Starting soon", variant: "imminent" };
  }

  if (diffMinutes < 60) {
    return { label: `Starts in ${diffMinutes} min`, variant: "imminent" };
  }

  if (diffHours < 24) {
    return {
      label:
        diffHours === 1 ? "Starts in 1 hour" : `Starts in ${diffHours} hours`,
      variant: "upcoming",
    };
  }

  return {
    label: diffDays === 1 ? "Starts in 1 day" : `Starts in ${diffDays} days`,
    variant: "upcoming",
  };
}

/**
 * Check if a game can accept new players
 */
export function canAcceptPlayers(game: Game): boolean {
  return game.status === "open" && game.current_players < game.max_players;
}

/**
 * Check if a game is in the past
 */
export function isGamePast(game: Game): boolean {
  return isPast(parseISO(game.scheduled_at));
}

/**
 * Get available creator actions for a game
 */
export function getAvailableCreatorActions(game: Game): {
  canEdit: boolean;
  canCancel: boolean;
  canClose: boolean;
  canReopen: boolean;
  canMarkComplete: boolean;
} {
  const isPastGame = isGamePast(game);
  const displayStatus = getDisplayStatus(game);

  // Terminal states - no actions allowed
  if (game.status === "cancelled" || game.status === "completed") {
    return {
      canEdit: false,
      canCancel: false,
      canClose: false,
      canReopen: false,
      canMarkComplete: false,
    };
  }

  // Past game that's auto-completed in display
  if (isPastGame) {
    return {
      canEdit: false,
      canCancel: false,
      canClose: false,
      canReopen: false,
      canMarkComplete: true, // Can explicitly mark as completed
    };
  }

  // Future games
  return {
    canEdit: game.status !== "closed",
    canCancel: true,
    canClose: game.status === "open" || game.status === "full",
    canReopen: game.status === "closed",
    canMarkComplete: true,
  };
}

/**
 * Get status badge variant for UI display
 */
export function getStatusBadgeVariant(
  status: DisplayGameStatus,
): "success" | "warning" | "destructive" | "secondary" | "default" {
  switch (status) {
    case "open":
      return "success";
    case "full":
      return "warning";
    case "cancelled":
      return "destructive";
    case "completed":
      return "secondary";
    case "closed":
      return "default";
    default:
      return "secondary";
  }
}

/**
 * Get human-readable status label
 */
export function getStatusLabel(status: DisplayGameStatus): string {
  switch (status) {
    case "open":
      return "Open";
    case "full":
      return "Full";
    case "cancelled":
      return "Cancelled";
    case "completed":
      return "Completed";
    case "closed":
      return "Closed";
    default:
      return status;
  }
}
