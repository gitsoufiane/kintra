import { renderHook, waitFor } from "@testing-library/react-native";
import {
  useCurrentProfile,
  useUpdateProfile,
} from "@/hooks/queries/useProfile";
import { createWrapper, createTestQueryClient } from "../mocks/testUtils";
import { createMockProfile } from "../mocks/data";
import { mockSupabase, mockAuth, resetSupabaseMocks } from "../mocks/supabase";

// Mock the auth store
const mockUser: { id: string; email: string } | null = {
  id: "test-user-id",
  email: "test@example.com",
};
const mockUseAuthStore = jest.fn(() => ({
  user: mockUser as { id: string; email: string } | null,
  session: null,
  initialized: true,
}));

jest.mock("@/stores/authStore", () => ({
  useAuthStore: () => mockUseAuthStore(),
}));

// Reset mocks before each test
beforeEach(() => {
  resetSupabaseMocks();
  // Set up authenticated user
  mockAuth.getUser.mockResolvedValue({
    data: { user: { id: "test-user-id", email: "test@example.com" } },
    error: null,
  });
  // Reset auth store mock
  mockUseAuthStore.mockReturnValue({
    user: mockUser,
    session: null,
    initialized: true,
  });
});

describe("useCurrentProfile", () => {
  it("should fetch current user profile successfully", async () => {
    const mockProfile = createMockProfile({
      id: "test-user-id",
      display_name: "Test User",
      bio: "Test bio",
    });

    const profilesBuilder = mockSupabase.from("profiles");
    profilesBuilder.single.mockResolvedValue({
      data: mockProfile,
      error: null,
    });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useCurrentProfile(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(mockProfile);
    expect(result.current.data?.display_name).toBe("Test User");
  });

  it("should not fetch when user is not authenticated", () => {
    // Clear the user in auth store
    mockUseAuthStore.mockReturnValue({
      user: null,
      session: null,
      initialized: true,
    });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useCurrentProfile(), {
      wrapper: createWrapper(queryClient),
    });

    // Query should be disabled when no user
    expect(result.current.isPending).toBe(true);
    expect(result.current.fetchStatus).toBe("idle");
  });

  it("should handle errors when fetching profile", async () => {
    const profilesBuilder = mockSupabase.from("profiles");
    profilesBuilder.single.mockResolvedValue({
      data: null,
      error: new Error("Profile not found"),
    });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useCurrentProfile(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBeDefined();
  });

  it("should throw error when Supabase auth fails", async () => {
    mockAuth.getUser.mockResolvedValue({
      data: { user: null },
      error: null,
    });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useCurrentProfile(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe("Not authenticated");
  });
});

describe("useUpdateProfile", () => {
  it("should update profile successfully", async () => {
    const originalProfile = createMockProfile({
      id: "test-user-id",
      display_name: "Original Name",
      bio: "Original bio",
    });

    const updatedProfile = {
      ...originalProfile,
      display_name: "Updated Name",
      bio: "Updated bio",
    };

    const profilesBuilder = mockSupabase.from("profiles");
    profilesBuilder.single.mockResolvedValue({
      data: updatedProfile,
      error: null,
    });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useUpdateProfile(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.mutate({ display_name: "Updated Name", bio: "Updated bio" });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(updatedProfile);
    expect(profilesBuilder.update).toHaveBeenCalled();
  });

  it("should update cache on success", async () => {
    const updatedProfile = createMockProfile({
      id: "test-user-id",
      display_name: "Updated Name",
    });

    const profilesBuilder = mockSupabase.from("profiles");
    profilesBuilder.single.mockResolvedValue({
      data: updatedProfile,
      error: null,
    });

    const queryClient = createTestQueryClient();
    const setQueryDataSpy = jest.spyOn(queryClient, "setQueryData");

    const { result } = renderHook(() => useUpdateProfile(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.mutate({ display_name: "Updated Name" });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    // Verify cache was updated
    expect(setQueryDataSpy).toHaveBeenCalled();
  });

  it("should handle errors when updating profile", async () => {
    const profilesBuilder = mockSupabase.from("profiles");
    profilesBuilder.single.mockResolvedValue({
      data: null,
      error: new Error("Update failed"),
    });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useUpdateProfile(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.mutate({ display_name: "Test" });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBeDefined();
  });

  it("should fail when not authenticated", async () => {
    mockAuth.getUser.mockResolvedValue({
      data: { user: null },
      error: null,
    });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useUpdateProfile(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.mutate({ display_name: "Test" });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe("Not authenticated");
  });
});
