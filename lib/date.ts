import {
  format,
  formatDistance,
  formatRelative,
  isToday,
  isTomorrow,
  isYesterday,
  parseISO,
} from "date-fns";

/**
 * Parse a date string to Date object
 */
export function parseDate(dateString: string): Date {
  return parseISO(dateString);
}

/**
 * Format date as "MMM yyyy" (e.g., "Dec 2024")
 */
export function formatMonthYear(dateString: string): string {
  return format(parseISO(dateString), "MMM yyyy");
}

/**
 * Format date as "MMM d, yyyy" (e.g., "Dec 25, 2024")
 */
export function formatFullDate(dateString: string): string {
  return format(parseISO(dateString), "MMM d, yyyy");
}

/**
 * Format date as "MMM d" (e.g., "Dec 25")
 */
export function formatShortDate(dateString: string): string {
  return format(parseISO(dateString), "MMM d");
}

/**
 * Format time as "h:mm a" (e.g., "3:30 PM")
 */
export function formatTime(dateString: string): string {
  return format(parseISO(dateString), "h:mm a");
}

/**
 * Format date and time as "MMM d, h:mm a" (e.g., "Dec 25, 3:30 PM")
 */
export function formatDateTime(dateString: string): string {
  return format(parseISO(dateString), "MMM d, h:mm a");
}

/**
 * Format date with day of week as "EEE, MMM d" (e.g., "Wed, Dec 25")
 */
export function formatDateWithDay(dateString: string): string {
  return format(parseISO(dateString), "EEE, MMM d");
}

/**
 * Format date and time with day as "EEE, MMM d 'at' h:mm a" (e.g., "Wed, Dec 25 at 3:30 PM")
 */
export function formatDateTimeWithDay(dateString: string): string {
  return format(parseISO(dateString), "EEE, MMM d 'at' h:mm a");
}

/**
 * Get relative time (e.g., "2 hours ago", "in 3 days")
 */
export function formatRelativeTime(dateString: string): string {
  return formatDistance(parseISO(dateString), new Date(), { addSuffix: true });
}

/**
 * Get smart date label (Today, Tomorrow, Yesterday, or formatted date)
 */
export function formatSmartDate(dateString: string): string {
  const date = parseISO(dateString);

  if (isToday(date)) {
    return `Today at ${format(date, "h:mm a")}`;
  }
  if (isTomorrow(date)) {
    return `Tomorrow at ${format(date, "h:mm a")}`;
  }
  if (isYesterday(date)) {
    return `Yesterday at ${format(date, "h:mm a")}`;
  }

  return formatDateTimeWithDay(dateString);
}

/**
 * Format for game cards - smart date with relative context
 */
export function formatGameDate(dateString: string): string {
  const date = parseISO(dateString);

  if (isToday(date)) {
    return `Today, ${format(date, "h:mm a")}`;
  }
  if (isTomorrow(date)) {
    return `Tomorrow, ${format(date, "h:mm a")}`;
  }

  return format(date, "EEE, MMM d, h:mm a");
}

/**
 * Format date as year only (e.g., "2025")
 */
export function formatYear(dateString: string): string {
  return format(parseISO(dateString), "yyyy");
}
