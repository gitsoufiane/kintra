import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import { GameCard } from "@/components/game/GameCard";
import { createMockGame } from "../../mocks/data";
import { GameWithDistance } from "@/lib/queries/api/games";
import { Game } from "@/types";

// Helper to create a GameWithDistance
function createMockGameWithDistance(
  overrides?: Partial<Game> & { distance?: number },
): GameWithDistance {
  const { distance = 2.5, ...gameOverrides } = overrides || {};
  return {
    ...createMockGame(gameOverrides),
    distance,
  };
}

// Mock lucide-react-native icons
jest.mock("lucide-react-native", () => ({
  Calendar: () => null,
  MapPin: () => null,
  Users: () => null,
}));

describe("GameCard", () => {
  it("renders game title", () => {
    const game = createMockGameWithDistance({
      title: "Sunday Basketball",
    });
    const onPress = jest.fn();

    const { getByText } = render(<GameCard game={game} onPress={onPress} />);

    expect(getByText("Sunday Basketball")).toBeTruthy();
  });

  it("renders activity emoji", () => {
    const game = createMockGameWithDistance({
      activity_type: "bowling",
    });
    const onPress = jest.fn();

    const { getByText } = render(<GameCard game={game} onPress={onPress} />);

    // Bowling emoji
    expect(getByText("🎳")).toBeTruthy();
  });

  it("renders distance", () => {
    const game = createMockGameWithDistance({
      distance: 3.7,
    });
    const onPress = jest.fn();

    const { getByText } = render(<GameCard game={game} onPress={onPress} />);

    expect(getByText("3.7 km")).toBeTruthy();
  });

  it("calls onPress when pressed", () => {
    const game = createMockGameWithDistance({
      status: "open",
    });
    const onPress = jest.fn();

    const { getByText } = render(<GameCard game={game} onPress={onPress} />);

    fireEvent.press(getByText(game.title));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("shows skill level badge", () => {
    const game = createMockGameWithDistance({
      skill_level: "beginner",
    });
    const onPress = jest.fn();

    const { getByText } = render(<GameCard game={game} onPress={onPress} />);

    expect(getByText("Beginner")).toBeTruthy();
  });

  it("shows intermediate skill level", () => {
    const game = createMockGameWithDistance({
      skill_level: "intermediate",
    });
    const onPress = jest.fn();

    const { getByText } = render(<GameCard game={game} onPress={onPress} />);

    expect(getByText("Intermediate")).toBeTruthy();
  });

  it("shows advanced skill level", () => {
    const game = createMockGameWithDistance({
      skill_level: "advanced",
    });
    const onPress = jest.fn();

    const { getByText } = render(<GameCard game={game} onPress={onPress} />);

    expect(getByText("Advanced")).toBeTruthy();
  });

  it("shows player count", () => {
    const game = createMockGameWithDistance({
      current_players: 2,
      max_players: 6,
    });
    const onPress = jest.fn();

    const { getByText } = render(<GameCard game={game} onPress={onPress} />);

    expect(getByText("2/6 spots")).toBeTruthy();
  });

  it("shows location name", () => {
    const game = createMockGameWithDistance({
      location_name: "Central Park Courts",
    });
    const onPress = jest.fn();

    const { getByText } = render(<GameCard game={game} onPress={onPress} />);

    expect(getByText("Central Park Courts")).toBeTruthy();
  });

  it("does not call onPress when game is not open", () => {
    const game = createMockGameWithDistance({
      status: "full",
    });
    const onPress = jest.fn();

    const { getByText } = render(<GameCard game={game} onPress={onPress} />);

    fireEvent.press(getByText(game.title));
    expect(onPress).not.toHaveBeenCalled();
  });

  it("shows Full badge when game status is full", () => {
    const game = createMockGameWithDistance({
      status: "full",
    });
    const onPress = jest.fn();

    const { getByText } = render(<GameCard game={game} onPress={onPress} />);

    expect(getByText("Full")).toBeTruthy();
  });

  it("shows Cancelled badge when game status is cancelled", () => {
    const game = createMockGameWithDistance({
      status: "cancelled",
    });
    const onPress = jest.fn();

    const { getByText } = render(<GameCard game={game} onPress={onPress} />);

    expect(getByText("Cancelled")).toBeTruthy();
  });

  it("renders different activity emojis correctly", () => {
    const activities = [
      { type: "tennis", emoji: "🎾" },
      { type: "pickleball", emoji: "🏓" },
      { type: "billiards", emoji: "🎱" },
      { type: "chess", emoji: "♟️" },
      { type: "hiking", emoji: "🥾" },
    ] as const;

    activities.forEach(({ type, emoji }) => {
      const game = createMockGameWithDistance({
        activity_type: type,
      });
      const onPress = jest.fn();

      const { getByText, unmount } = render(
        <GameCard game={game} onPress={onPress} />,
      );

      expect(getByText(emoji)).toBeTruthy();
      unmount();
    });
  });
});
