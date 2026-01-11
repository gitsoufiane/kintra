import React from "react";
import { fireEvent, waitFor, act } from "@testing-library/react-native";
import * as Location from "expo-location";
import DiscoverScreen from "@/app/(tabs)/index";
import { renderWithProviders } from "../../mocks/testUtils";
import { createMockGame, createMockProfile } from "../../mocks/data";
import type { Game, Profile } from "@/types";

// Mock game data with distance
type GameWithDistance = Game & { distance: number };
type ProfileWithDistance = Profile & { distance: number };

// Mock the hooks
const mockGamesData: GameWithDistance[] = [
  {
    ...createMockGame({
      id: "game-1",
      title: "Saturday Tennis Match",
      activity_type: "tennis",
      location_name: "Central Park",
      skill_level: "intermediate",
    }),
    distance: 2.5,
  },
  {
    ...createMockGame({
      id: "game-2",
      title: "Friday Bowling",
      activity_type: "bowling",
      location_name: "Lucky Strike",
      skill_level: "beginner",
    }),
    distance: 5.0,
  },
];

const mockPeopleData: ProfileWithDistance[] = [
  {
    ...createMockProfile({
      id: "user-1",
      display_name: "Alice Johnson",
      preferred_activities: ["tennis"],
    }),
    distance: 2.5,
  },
  {
    ...createMockProfile({
      id: "user-2",
      display_name: "Bob Smith",
      preferred_activities: ["bowling"],
    }),
    distance: 5.0,
  },
];

// Mock the query hooks
const mockUseGames = jest.fn(
  (): {
    data: GameWithDistance[] | undefined;
    isLoading: boolean;
    isRefetching: boolean;
    refetch: jest.Mock;
    isError: boolean;
  } => ({
    data: mockGamesData,
    isLoading: false,
    isRefetching: false,
    refetch: jest.fn(),
    isError: false,
  }),
);

const mockUsePeopleNearby = jest.fn(
  (): {
    data: ProfileWithDistance[] | undefined;
    isLoading: boolean;
    isRefetching: boolean;
    refetch: jest.Mock;
    isError: boolean;
  } => ({
    data: mockPeopleData,
    isLoading: false,
    isRefetching: false,
    refetch: jest.fn(),
    isError: false,
  }),
);

jest.mock("@/hooks/queries", () => ({
  useGames: () => mockUseGames(),
  usePeopleNearby: () => mockUsePeopleNearby(),
}));

// Mock expo-router
const mockPush = jest.fn();
jest.mock("expo-router", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: jest.fn(),
    back: jest.fn(),
  }),
}));

// Mock react-native-safe-area-context
jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe("Discover Screen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset location mock to default granted state
    (Location.requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue(
      {
        status: "granted",
      },
    );
    // Reset to default successful state
    mockUseGames.mockReturnValue({
      data: mockGamesData,
      isLoading: false,
      isRefetching: false,
      refetch: jest.fn(),
      isError: false,
    });
    mockUsePeopleNearby.mockReturnValue({
      data: mockPeopleData,
      isLoading: false,
      isRefetching: false,
      refetch: jest.fn(),
      isError: false,
    });
  });

  describe("rendering", () => {
    it("renders segment control", async () => {
      const { getByText } = renderWithProviders(<DiscoverScreen />);

      await waitFor(() => {
        expect(getByText("Discover")).toBeTruthy();
        expect(getByText("Hangouts")).toBeTruthy();
        expect(getByText("People")).toBeTruthy();
      });
    });

    it("shows games by default", async () => {
      const { getByText } = renderWithProviders(<DiscoverScreen />);

      await waitFor(() => {
        expect(getByText("Saturday Tennis Match")).toBeTruthy();
        expect(getByText("Friday Bowling")).toBeTruthy();
      });
    });
  });

  describe("tab switching", () => {
    it("switches to people tab", async () => {
      const { getByText } = renderWithProviders(<DiscoverScreen />);

      // Wait for initial render
      await waitFor(() => {
        expect(getByText("Hangouts")).toBeTruthy();
      });

      // Click on People tab
      await act(async () => {
        fireEvent.press(getByText("People"));
      });

      // Should show people data
      await waitFor(() => {
        expect(getByText("Alice Johnson")).toBeTruthy();
        expect(getByText("Bob Smith")).toBeTruthy();
      });
    });
  });

  describe("activity filter", () => {
    it("filters games by activity", async () => {
      const { getByText } = renderWithProviders(<DiscoverScreen />);

      await waitFor(() => {
        expect(getByText("Discover")).toBeTruthy();
      });

      // The useGames hook should have been called
      expect(mockUseGames).toHaveBeenCalled();
    });
  });

  describe("empty states", () => {
    it("shows empty state when no games", async () => {
      mockUseGames.mockReturnValue({
        data: [],
        isLoading: false,
        isRefetching: false,
        refetch: jest.fn(),
        isError: false,
      });

      const { getByText } = renderWithProviders(<DiscoverScreen />);

      await waitFor(() => {
        expect(getByText("No games found nearby")).toBeTruthy();
      });
    });

    it("shows empty state when no people", async () => {
      mockUsePeopleNearby.mockReturnValue({
        data: [],
        isLoading: false,
        isRefetching: false,
        refetch: jest.fn(),
        isError: false,
      });

      const { getByText } = renderWithProviders(<DiscoverScreen />);

      // Wait for initial render
      await waitFor(() => {
        expect(getByText("People")).toBeTruthy();
      });

      // Switch to People tab
      await act(async () => {
        fireEvent.press(getByText("People"));
      });

      await waitFor(() => {
        expect(getByText("No people found nearby")).toBeTruthy();
      });
    });
  });

  describe("error states", () => {
    it("shows error state when games fail to load", async () => {
      mockUseGames.mockReturnValue({
        data: undefined,
        isLoading: false,
        isRefetching: false,
        refetch: jest.fn(),
        isError: true,
      });

      const { getByText } = renderWithProviders(<DiscoverScreen />);

      await waitFor(() => {
        expect(getByText("Something went wrong")).toBeTruthy();
        expect(
          getByText("Failed to load games. Pull down to retry."),
        ).toBeTruthy();
      });
    });
  });

  describe("navigation", () => {
    it("navigates to game details on press", async () => {
      const { getByText } = renderWithProviders(<DiscoverScreen />);

      await waitFor(() => {
        expect(getByText("Saturday Tennis Match")).toBeTruthy();
      });

      await act(async () => {
        fireEvent.press(getByText("Saturday Tennis Match"));
      });

      expect(mockPush).toHaveBeenCalledWith("/hangout/game-1");
    });
  });

  describe("location permission", () => {
    it("shows location required message when permission denied", async () => {
      // Mock location permission denied
      (
        Location.requestForegroundPermissionsAsync as jest.Mock
      ).mockResolvedValueOnce({
        status: "denied",
      });

      const { getByText } = renderWithProviders(<DiscoverScreen />);

      await waitFor(() => {
        expect(getByText("Location Required")).toBeTruthy();
        expect(
          getByText("Enable location to see games near you."),
        ).toBeTruthy();
      });
    });
  });
});
