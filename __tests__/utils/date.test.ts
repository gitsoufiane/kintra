import { formatGameDate, formatRelativeTime } from "@/lib/date";
import { isGamePast } from "@/lib/gameStatus";
import { Game } from "@/types";

// Helper to create a mock game with a specific scheduled_at
const createMockGame = (scheduled_at: string): Game => ({
  id: "game-1",
  created_at: "2024-01-01T00:00:00.000Z",
  updated_at: "2024-01-01T00:00:00.000Z",
  creator_id: "user-1",
  title: "Test Game",
  activity_type: "bowling",
  scheduled_at,
  location_name: "Test Location",
  location_lat: 40.7128,
  location_lng: -74.006,
  status: "open",
  skill_level: "beginner",
  max_players: 4,
  current_players: 1,
  description: null,
  creator: undefined,
});

// Helper to create date strings relative to now
const createDateString = (offsetMs: number): string => {
  return new Date(Date.now() + offsetMs).toISOString();
};

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

describe("formatGameDate", () => {
  it("formats today's date with 'Today' prefix", () => {
    // Create a date 2 hours from now (today)
    const todayDate = createDateString(2 * HOUR_MS);
    const result = formatGameDate(todayDate);
    expect(result).toMatch(/^Today,/);
  });

  it("formats tomorrow's date with 'Tomorrow' prefix", () => {
    // Create a date 25 hours from now (tomorrow)
    const tomorrowDate = createDateString(25 * HOUR_MS);
    const result = formatGameDate(tomorrowDate);
    expect(result).toMatch(/^Tomorrow,/);
  });

  it("formats other dates with weekday and month", () => {
    // Create a date 3 days from now
    const futureDate = createDateString(3 * DAY_MS);
    const result = formatGameDate(futureDate);
    // Should be like "Wed, Jan 15, 3:30 PM"
    expect(result).toMatch(
      /^[A-Z][a-z]{2}, [A-Z][a-z]{2} \d{1,2}, \d{1,2}:\d{2} [AP]M$/,
    );
  });

  it("includes time in the formatted string", () => {
    const dateWithTime = "2025-06-15T14:30:00.000Z";
    const result = formatGameDate(dateWithTime);
    // Should contain time portion
    expect(result).toMatch(/\d{1,2}:\d{2} [AP]M/);
  });
});

describe("formatRelativeTime", () => {
  it("formats past dates with 'ago' suffix", () => {
    const pastDate = createDateString(-2 * HOUR_MS);
    const result = formatRelativeTime(pastDate);
    expect(result).toContain("ago");
  });

  it("formats future dates with 'in' prefix", () => {
    const futureDate = createDateString(2 * HOUR_MS);
    const result = formatRelativeTime(futureDate);
    expect(result).toMatch(/^in /);
  });

  it("formats hours correctly", () => {
    const pastDate = createDateString(-3 * HOUR_MS);
    const result = formatRelativeTime(pastDate);
    expect(result).toMatch(/hours? ago/);
  });

  it("formats days correctly", () => {
    const pastDate = createDateString(-2 * DAY_MS);
    const result = formatRelativeTime(pastDate);
    expect(result).toMatch(/days? ago/);
  });

  it("formats minutes correctly for recent times", () => {
    const recentDate = createDateString(-15 * 60 * 1000); // 15 minutes ago
    const result = formatRelativeTime(recentDate);
    expect(result).toMatch(/minutes? ago/);
  });
});

describe("isGamePast", () => {
  it("returns true for games scheduled in the past", () => {
    const pastGame = createMockGame(createDateString(-1 * HOUR_MS));
    expect(isGamePast(pastGame)).toBe(true);
  });

  it("returns false for games scheduled in the future", () => {
    const futureGame = createMockGame(createDateString(1 * HOUR_MS));
    expect(isGamePast(futureGame)).toBe(false);
  });

  it("returns true for games scheduled yesterday", () => {
    const yesterdayGame = createMockGame(createDateString(-1 * DAY_MS));
    expect(isGamePast(yesterdayGame)).toBe(true);
  });

  it("returns false for games scheduled tomorrow", () => {
    const tomorrowGame = createMockGame(createDateString(1 * DAY_MS));
    expect(isGamePast(tomorrowGame)).toBe(false);
  });

  it("handles edge case of game scheduled for now", () => {
    // A game scheduled for right now is technically past
    const nowGame = createMockGame(createDateString(-1000)); // 1 second ago
    expect(isGamePast(nowGame)).toBe(true);
  });
});
