import { renderHook, waitFor } from "@testing-library/react-native";
import { useGames, useCreateGame } from "@/hooks/queries/useGames";
import { createWrapper, createTestQueryClient } from "../mocks/testUtils";
import { createMockGame, createMockProfile } from "../mocks/data";
import {
  mockSupabase,
  mockAuth,
  setQueryResult,
  resetSupabaseMocks,
} from "../mocks/supabase";
import type { ActivityType, CreateGameInput } from "@/types";

// Reset mocks before each test
beforeEach(() => {
  resetSupabaseMocks();
});

describe("useGames", () => {
  const defaultOptions = {
    userLat: 37.7749,
    userLng: -122.4194,
    maxDistance: 50,
  };

  describe("fetches games successfully", () => {
    it("should return games when query succeeds", async () => {
      const mockCreator = createMockProfile({ id: "creator-1" });
      const mockGamesData = [
        createMockGame({
          id: "game-1",
          creator_id: "other-user",
          location_lat: 37.78,
          location_lng: -122.42,
          status: "open",
          creator: mockCreator,
        }),
        createMockGame({
          id: "game-2",
          creator_id: "other-user",
          location_lat: 37.79,
          location_lng: -122.43,
          status: "open",
          creator: mockCreator,
        }),
      ];

      setQueryResult("games", { data: mockGamesData });

      const queryClient = createTestQueryClient();
      const { result } = renderHook(() => useGames(defaultOptions), {
        wrapper: createWrapper(queryClient),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toBeDefined();
      expect(result.current.data?.length).toBe(2);
      expect(result.current.data?.[0]).toHaveProperty("distance");
    });

    it("should sort games by distance", async () => {
      const mockCreator = createMockProfile({ id: "creator-1" });
      // Game 2 is closer to user location
      const mockGamesData = [
        createMockGame({
          id: "game-1",
          creator_id: "other-user",
          location_lat: 38.0, // Further away
          location_lng: -122.0,
          status: "open",
          creator: mockCreator,
        }),
        createMockGame({
          id: "game-2",
          creator_id: "other-user",
          location_lat: 37.775, // Closer
          location_lng: -122.42,
          status: "open",
          creator: mockCreator,
        }),
      ];

      setQueryResult("games", { data: mockGamesData });

      const queryClient = createTestQueryClient();
      const { result } = renderHook(() => useGames(defaultOptions), {
        wrapper: createWrapper(queryClient),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      // Game-2 should be first as it's closer
      expect(result.current.data?.[0].id).toBe("game-2");
      expect(result.current.data?.[1].id).toBe("game-1");
    });

    it("should filter out games beyond maxDistance", async () => {
      const mockCreator = createMockProfile({ id: "creator-1" });
      const mockGamesData = [
        createMockGame({
          id: "game-1",
          creator_id: "other-user",
          location_lat: 37.78, // Within 50km
          location_lng: -122.42,
          status: "open",
          creator: mockCreator,
        }),
        createMockGame({
          id: "game-2",
          creator_id: "other-user",
          location_lat: 40.0, // Very far, ~300km away
          location_lng: -122.0,
          status: "open",
          creator: mockCreator,
        }),
      ];

      setQueryResult("games", { data: mockGamesData });

      const queryClient = createTestQueryClient();
      const { result } = renderHook(
        () => useGames({ ...defaultOptions, maxDistance: 50 }),
        { wrapper: createWrapper(queryClient) },
      );

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      // Only the nearby game should be returned
      expect(result.current.data?.length).toBe(1);
      expect(result.current.data?.[0].id).toBe("game-1");
    });

    it("should not fetch when location is invalid", () => {
      const queryClient = createTestQueryClient();
      const { result } = renderHook(
        () => useGames({ ...defaultOptions, userLat: 0, userLng: 0 }),
        { wrapper: createWrapper(queryClient) },
      );

      // Query should not be enabled
      expect(result.current.isPending).toBe(true);
      expect(result.current.fetchStatus).toBe("idle");
    });

    it("should respect enabled option", () => {
      const queryClient = createTestQueryClient();
      const { result } = renderHook(
        () => useGames({ ...defaultOptions, enabled: false }),
        { wrapper: createWrapper(queryClient) },
      );

      expect(result.current.isPending).toBe(true);
      expect(result.current.fetchStatus).toBe("idle");
    });
  });

  describe("filters by activity type", () => {
    it("should include activity type in query when provided", async () => {
      const mockCreator = createMockProfile({ id: "creator-1" });
      const tennisGame = createMockGame({
        id: "game-tennis",
        activity_type: "tennis",
        creator_id: "other-user",
        location_lat: 37.78,
        location_lng: -122.42,
        status: "open",
        creator: mockCreator,
      });

      setQueryResult("games", { data: [tennisGame] });

      const queryClient = createTestQueryClient();
      const { result } = renderHook(
        () => useGames({ ...defaultOptions, activityType: "tennis" }),
        { wrapper: createWrapper(queryClient) },
      );

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      // Verify the query builder was called with activity type filter
      expect(mockSupabase.from).toHaveBeenCalledWith("games");
      const gamesBuilder = mockSupabase.from("games");
      expect(gamesBuilder.eq).toHaveBeenCalledWith("activity_type", "tennis");
    });

    it("should return only games of specified activity type", async () => {
      const mockCreator = createMockProfile({ id: "creator-1" });
      // Simulate that Supabase returns only tennis games when filtered
      const tennisGames = [
        createMockGame({
          id: "game-tennis-1",
          activity_type: "tennis",
          creator_id: "other-user",
          location_lat: 37.78,
          location_lng: -122.42,
          status: "open",
          creator: mockCreator,
        }),
      ];

      setQueryResult("games", { data: tennisGames });

      const queryClient = createTestQueryClient();
      const { result } = renderHook(
        () =>
          useGames({
            ...defaultOptions,
            activityType: "tennis" as ActivityType,
          }),
        { wrapper: createWrapper(queryClient) },
      );

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.length).toBe(1);
      expect(result.current.data?.[0].activity_type).toBe("tennis");
    });

    it("should not filter by activity when null", async () => {
      const mockCreator = createMockProfile({ id: "creator-1" });
      const mixedGames = [
        createMockGame({
          id: "game-1",
          activity_type: "tennis",
          creator_id: "other-user",
          location_lat: 37.78,
          location_lng: -122.42,
          status: "open",
          creator: mockCreator,
        }),
        createMockGame({
          id: "game-2",
          activity_type: "bowling",
          creator_id: "other-user",
          location_lat: 37.79,
          location_lng: -122.43,
          status: "open",
          creator: mockCreator,
        }),
      ];

      setQueryResult("games", { data: mixedGames });

      const queryClient = createTestQueryClient();
      const { result } = renderHook(
        () => useGames({ ...defaultOptions, activityType: null }),
        { wrapper: createWrapper(queryClient) },
      );

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      // Should return all games
      expect(result.current.data?.length).toBe(2);
    });
  });
});

describe("useCreateGame", () => {
  beforeEach(() => {
    resetSupabaseMocks();
    // Set up authenticated user
    mockAuth.getUser.mockResolvedValue({
      data: { user: { id: "test-user-id", email: "test@example.com" } },
      error: null,
    });
  });

  it("should create game successfully", async () => {
    const gameInput: CreateGameInput = {
      activity_type: "bowling",
      title: "Test Game",
      description: "A fun bowling game",
      location_name: "Lucky Strike Lanes",
      location_lat: 37.78,
      location_lng: -122.42,
      scheduled_at: new Date(Date.now() + 86400000).toISOString(),
      max_players: 4,
      skill_level: "intermediate",
    };

    const createdGame = createMockGame({
      id: "new-game-id",
      ...gameInput,
      creator_id: "test-user-id",
      current_players: 1,
      status: "open",
    });

    // Mock the insert chain to return the created game
    const gamesBuilder = mockSupabase.from("games");
    gamesBuilder.single.mockResolvedValue({ data: createdGame, error: null });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useCreateGame(), {
      wrapper: createWrapper(queryClient),
    });

    // Trigger the mutation
    result.current.mutate(gameInput);

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(createdGame);
    expect(gamesBuilder.insert).toHaveBeenCalled();
  });

  it("should include creator_id and default values", async () => {
    const gameInput: CreateGameInput = {
      activity_type: "tennis",
      title: "Tennis Match",
      description: "Quick match",
      location_name: "Courts",
      location_lat: 37.78,
      location_lng: -122.42,
      scheduled_at: new Date(Date.now() + 86400000).toISOString(),
      max_players: 4,
      skill_level: "beginner",
    };

    const createdGame = createMockGame({
      id: "new-game-id",
      ...gameInput,
      creator_id: "test-user-id",
      current_players: 1,
      status: "open",
    });

    const gamesBuilder = mockSupabase.from("games");
    gamesBuilder.single.mockResolvedValue({ data: createdGame, error: null });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useCreateGame(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.mutate(gameInput);

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    // Verify insert was called with creator_id and defaults
    expect(gamesBuilder.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        creator_id: "test-user-id",
        current_players: 1,
        status: "open",
      }),
    );
  });

  it("should invalidate queries on success", async () => {
    const gameInput: CreateGameInput = {
      activity_type: "bowling",
      title: "New Game",
      description: "Description",
      location_name: "Location",
      location_lat: 37.78,
      location_lng: -122.42,
      scheduled_at: new Date(Date.now() + 86400000).toISOString(),
      max_players: 4,
      skill_level: "intermediate",
    };

    const createdGame = createMockGame({
      id: "new-game-id",
      ...gameInput,
      creator_id: "test-user-id",
    });

    const gamesBuilder = mockSupabase.from("games");
    gamesBuilder.single.mockResolvedValue({ data: createdGame, error: null });

    const queryClient = createTestQueryClient();
    const invalidateSpy = jest.spyOn(queryClient, "invalidateQueries");

    const { result } = renderHook(() => useCreateGame(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.mutate(gameInput);

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    // Verify query invalidation was called
    expect(invalidateSpy).toHaveBeenCalled();
  });

  it("should handle errors", async () => {
    const gameInput: CreateGameInput = {
      activity_type: "bowling",
      title: "Test",
      description: "Test",
      location_name: "Location",
      location_lat: 37.78,
      location_lng: -122.42,
      scheduled_at: new Date(Date.now() + 86400000).toISOString(),
      max_players: 4,
      skill_level: "intermediate",
    };

    const gamesBuilder = mockSupabase.from("games");
    gamesBuilder.single.mockResolvedValue({
      data: null,
      error: new Error("Insert failed"),
    });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useCreateGame(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.mutate(gameInput);

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBeDefined();
  });

  it("should fail when not authenticated", async () => {
    // Clear authenticated user
    mockAuth.getUser.mockResolvedValue({
      data: { user: null },
      error: null,
    });

    const gameInput: CreateGameInput = {
      activity_type: "bowling",
      title: "Test",
      description: "Test",
      location_name: "Location",
      location_lat: 37.78,
      location_lng: -122.42,
      scheduled_at: new Date(Date.now() + 86400000).toISOString(),
      max_players: 4,
      skill_level: "intermediate",
    };

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useCreateGame(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.mutate(gameInput);

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe("Not authenticated");
  });
});
