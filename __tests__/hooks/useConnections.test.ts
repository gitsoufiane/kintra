import { renderHook, waitFor } from "@testing-library/react-native";
import {
  useConnections,
  useConnectionStatus,
  useSendConnection,
  useRespondToConnection,
} from "@/hooks/queries/useConnections";
import { createWrapper, createTestQueryClient } from "../mocks/testUtils";
import { createMockConnection, createMockProfile } from "../mocks/data";
import {
  mockSupabase,
  mockAuth,
  setQueryResult,
  resetSupabaseMocks,
} from "../mocks/supabase";
import type { ConnectionStatus } from "@/types";

// Reset mocks before each test
beforeEach(() => {
  resetSupabaseMocks();
  // Set up authenticated user
  mockAuth.getUser.mockResolvedValue({
    data: { user: { id: "test-user-id", email: "test@example.com" } },
    error: null,
  });
});

describe("useConnections", () => {
  it("should fetch connections successfully", async () => {
    const requester = createMockProfile({ id: "profile-1" });
    const receiver = createMockProfile({ id: "profile-2" });
    const mockConnectionsData = [
      createMockConnection({
        id: "connection-1",
        requester_id: "profile-1",
        receiver_id: "test-user-id",
        status: "accepted",
        requester,
        receiver,
      }),
      createMockConnection({
        id: "connection-2",
        requester_id: "test-user-id",
        receiver_id: "profile-2",
        status: "pending",
        requester,
        receiver,
      }),
    ];

    setQueryResult("connections", { data: mockConnectionsData });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useConnections(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toBeDefined();
    expect(result.current.data?.length).toBe(2);
  });

  it("should filter connections by status", async () => {
    const requester = createMockProfile({ id: "profile-1" });
    const receiver = createMockProfile({ id: "test-user-id" });
    const acceptedConnections = [
      createMockConnection({
        id: "connection-1",
        requester_id: "profile-1",
        receiver_id: "test-user-id",
        status: "accepted",
        requester,
        receiver,
      }),
    ];

    setQueryResult("connections", { data: acceptedConnections });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(
      () => useConnections({ status: "accepted" }),
      { wrapper: createWrapper(queryClient) },
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    // Verify the query builder was called with status filter
    expect(mockSupabase.from).toHaveBeenCalledWith("connections");
    const connectionsBuilder = mockSupabase.from("connections");
    expect(connectionsBuilder.eq).toHaveBeenCalledWith("status", "accepted");
  });

  it("should respect enabled option", () => {
    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useConnections({ enabled: false }), {
      wrapper: createWrapper(queryClient),
    });

    expect(result.current.isPending).toBe(true);
    expect(result.current.fetchStatus).toBe("idle");
  });

  it("should return empty array when no connections exist", async () => {
    setQueryResult("connections", { data: [] });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useConnections(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual([]);
  });
});

describe("useConnectionStatus", () => {
  it("should return status for a user", async () => {
    const mockConnection = createMockConnection({
      id: "connection-1",
      requester_id: "test-user-id",
      receiver_id: "other-user-id",
      status: "pending",
    });

    setQueryResult("connections", { data: mockConnection });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(
      () => useConnectionStatus({ userId: "other-user-id" }),
      { wrapper: createWrapper(queryClient) },
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toBeDefined();
    expect(result.current.data?.status).toBe("pending");
  });

  it("should return null when no connection exists", async () => {
    setQueryResult("connections", { data: null });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(
      () => useConnectionStatus({ userId: "unknown-user-id" }),
      { wrapper: createWrapper(queryClient) },
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toBeNull();
  });

  it("should not fetch when userId is empty", () => {
    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useConnectionStatus({ userId: "" }), {
      wrapper: createWrapper(queryClient),
    });

    expect(result.current.isPending).toBe(true);
    expect(result.current.fetchStatus).toBe("idle");
  });

  it("should respect enabled option", () => {
    const queryClient = createTestQueryClient();
    const { result } = renderHook(
      () => useConnectionStatus({ userId: "some-user", enabled: false }),
      { wrapper: createWrapper(queryClient) },
    );

    expect(result.current.isPending).toBe(true);
    expect(result.current.fetchStatus).toBe("idle");
  });
});

describe("useSendConnection", () => {
  it("should send connection request successfully", async () => {
    const newConnection = createMockConnection({
      id: "new-connection-id",
      requester_id: "test-user-id",
      receiver_id: "other-user-id",
      status: "pending",
    });

    const connectionsBuilder = mockSupabase.from("connections");
    connectionsBuilder.single.mockResolvedValue({
      data: newConnection,
      error: null,
    });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useSendConnection(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.mutate("other-user-id");

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(newConnection);
    expect(connectionsBuilder.insert).toHaveBeenCalled();
  });

  it("should invalidate queries on success", async () => {
    const newConnection = createMockConnection({
      id: "new-connection-id",
      requester_id: "test-user-id",
      receiver_id: "other-user-id",
      status: "pending",
    });

    const connectionsBuilder = mockSupabase.from("connections");
    connectionsBuilder.single.mockResolvedValue({
      data: newConnection,
      error: null,
    });

    const queryClient = createTestQueryClient();
    const invalidateSpy = jest.spyOn(queryClient, "invalidateQueries");

    const { result } = renderHook(() => useSendConnection(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.mutate("other-user-id");

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(invalidateSpy).toHaveBeenCalled();
  });

  it("should handle errors", async () => {
    const connectionsBuilder = mockSupabase.from("connections");
    connectionsBuilder.single.mockResolvedValue({
      data: null,
      error: new Error("Insert failed"),
    });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useSendConnection(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.mutate("other-user-id");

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
    const { result } = renderHook(() => useSendConnection(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.mutate("other-user-id");

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe("Not authenticated");
  });
});

describe("useRespondToConnection", () => {
  it("should accept connection request", async () => {
    const acceptedConnection = createMockConnection({
      id: "connection-id",
      requester_id: "other-user-id",
      receiver_id: "test-user-id",
      status: "accepted",
    });

    const connectionsBuilder = mockSupabase.from("connections");
    connectionsBuilder.single.mockResolvedValue({
      data: acceptedConnection,
      error: null,
    });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useRespondToConnection(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.mutate({
      connectionId: "connection-id",
      status: "accepted",
      requesterId: "other-user-id",
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(acceptedConnection);
    expect(connectionsBuilder.update).toHaveBeenCalled();
  });

  it("should reject connection request", async () => {
    const rejectedConnection = createMockConnection({
      id: "connection-id",
      requester_id: "other-user-id",
      receiver_id: "test-user-id",
      status: "rejected",
    });

    const connectionsBuilder = mockSupabase.from("connections");
    connectionsBuilder.single.mockResolvedValue({
      data: rejectedConnection,
      error: null,
    });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useRespondToConnection(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.mutate({
      connectionId: "connection-id",
      status: "rejected",
      requesterId: "other-user-id",
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.status).toBe("rejected");
  });

  it("should invalidate queries on success", async () => {
    const acceptedConnection = createMockConnection({
      id: "connection-id",
      status: "accepted",
    });

    const connectionsBuilder = mockSupabase.from("connections");
    connectionsBuilder.single.mockResolvedValue({
      data: acceptedConnection,
      error: null,
    });

    const queryClient = createTestQueryClient();
    const invalidateSpy = jest.spyOn(queryClient, "invalidateQueries");

    const { result } = renderHook(() => useRespondToConnection(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.mutate({
      connectionId: "connection-id",
      status: "accepted",
      requesterId: "other-user-id",
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(invalidateSpy).toHaveBeenCalled();
  });

  it("should handle errors", async () => {
    const connectionsBuilder = mockSupabase.from("connections");
    connectionsBuilder.single.mockResolvedValue({
      data: null,
      error: new Error("Update failed"),
    });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useRespondToConnection(), {
      wrapper: createWrapper(queryClient),
    });

    result.current.mutate({
      connectionId: "connection-id",
      status: "accepted",
      requesterId: "other-user-id",
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBeDefined();
  });
});
