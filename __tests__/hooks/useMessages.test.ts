import { renderHook, waitFor } from "@testing-library/react-native";
import {
  useConversations,
  useMessages,
  useSendMessage,
} from "@/hooks/queries/useMessages";
import { createWrapper, createTestQueryClient } from "../mocks/testUtils";
import {
  createMockConversationWithDetails,
  createMockMessageWithSender,
  createMockProfile,
  createMockMessage,
} from "../mocks/data";
import { mockSupabase, mockAuth, setQueryResult, resetSupabaseMocks } from "../mocks/supabase";

// Reset mocks before each test
beforeEach(() => {
  resetSupabaseMocks();
  // Set up authenticated user
  mockAuth.getUser.mockResolvedValue({
    data: { user: { id: "test-user-id", email: "test@example.com" } },
    error: null,
  });
});

describe("useConversations", () => {
  it("should fetch conversations successfully", async () => {
    const otherUser = createMockProfile({ id: "other-user-id" });
    const mockConversations = [
      createMockConversationWithDetails({
        id: "conversation-1",
        type: "direct",
        other_user: otherUser,
        unread_count: 2,
      }),
      createMockConversationWithDetails({
        id: "conversation-2",
        type: "game",
        game_id: "game-1",
        unread_count: 0,
      }),
    ];

    // Mock the conversation_participants query
    setQueryResult("conversation_participants", {
      data: [
        { conversation_id: "conversation-1" },
        { conversation_id: "conversation-2" },
      ],
    });

    // Mock the conversations query
    setQueryResult("conversations", { data: mockConversations });

    // Mock messages query for last_message
    setQueryResult("messages", { data: [] });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useConversations(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toBeDefined();
  });

  it("should respect enabled option", () => {
    const queryClient = createTestQueryClient();
    const { result } = renderHook(
      () => useConversations(false),
      { wrapper: createWrapper(queryClient) }
    );

    expect(result.current.isPending).toBe(true);
    expect(result.current.fetchStatus).toBe("idle");
  });

  it("should return empty array when no conversations exist", async () => {
    // Mock no participations
    setQueryResult("conversation_participants", { data: [] });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useConversations(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual([]);
  });

  it("should throw error when not authenticated", async () => {
    mockAuth.getUser.mockResolvedValue({
      data: { user: null },
      error: null,
    });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useConversations(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe("Not authenticated");
  });
});

describe("useMessages", () => {
  it("should fetch messages successfully", async () => {
    const sender = createMockProfile({ id: "sender-id" });
    const mockMessages = [
      createMockMessageWithSender({
        id: "message-1",
        conversation_id: "conversation-1",
        sender_id: sender.id,
        content: "Hello!",
        sender,
      }),
      createMockMessageWithSender({
        id: "message-2",
        conversation_id: "conversation-1",
        sender_id: "test-user-id",
        content: "Hi there!",
      }),
    ];

    setQueryResult("messages", { data: mockMessages });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(
      () => useMessages("conversation-1"),
      { wrapper: createWrapper(queryClient) }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.pages).toBeDefined();
    expect(result.current.data?.pages[0]).toHaveLength(2);
    expect(result.current.data?.pages[0][0].content).toBe("Hello!");
  });

  it("should respect enabled option", () => {
    const queryClient = createTestQueryClient();
    const { result } = renderHook(
      () => useMessages("conversation-1", false),
      { wrapper: createWrapper(queryClient) }
    );

    expect(result.current.isPending).toBe(true);
    expect(result.current.fetchStatus).toBe("idle");
  });

  it("should not fetch when conversationId is empty", () => {
    const queryClient = createTestQueryClient();
    const { result } = renderHook(
      () => useMessages(""),
      { wrapper: createWrapper(queryClient) }
    );

    expect(result.current.isPending).toBe(true);
    expect(result.current.fetchStatus).toBe("idle");
  });

  it("should return empty array when no messages exist", async () => {
    setQueryResult("messages", { data: [] });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(
      () => useMessages("conversation-1"),
      { wrapper: createWrapper(queryClient) }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.pages[0]).toEqual([]);
  });
});

describe("useSendMessage", () => {
  it("should send message successfully", async () => {
    const newMessage = createMockMessage({
      id: "new-message-id",
      conversation_id: "conversation-1",
      sender_id: "test-user-id",
      content: "Test message",
    });

    const messagesBuilder = mockSupabase.from("messages");
    messagesBuilder.single.mockResolvedValue({ data: newMessage, error: null });

    // Also mock the conversations update
    const conversationsBuilder = mockSupabase.from("conversations");
    conversationsBuilder._setResult({ data: null, error: null });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(
      () => useSendMessage("conversation-1"),
      { wrapper: createWrapper(queryClient) }
    );

    result.current.mutate("Test message");

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(newMessage);
    expect(messagesBuilder.insert).toHaveBeenCalled();
  });

  it("should reject empty message", async () => {
    // The API should throw an error for empty messages
    const messagesBuilder = mockSupabase.from("messages");
    // We don't need to set up the mock result because the API will throw before
    // making the database call

    const queryClient = createTestQueryClient();
    const { result } = renderHook(
      () => useSendMessage("conversation-1"),
      { wrapper: createWrapper(queryClient) }
    );

    result.current.mutate("");

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe("Message content cannot be empty");
  });

  it("should reject whitespace-only message", async () => {
    const queryClient = createTestQueryClient();
    const { result } = renderHook(
      () => useSendMessage("conversation-1"),
      { wrapper: createWrapper(queryClient) }
    );

    result.current.mutate("   ");

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe("Message content cannot be empty");
  });

  it("should invalidate queries on success", async () => {
    const newMessage = createMockMessage({
      id: "new-message-id",
      conversation_id: "conversation-1",
      sender_id: "test-user-id",
      content: "Test message",
    });

    const messagesBuilder = mockSupabase.from("messages");
    messagesBuilder.single.mockResolvedValue({ data: newMessage, error: null });

    const conversationsBuilder = mockSupabase.from("conversations");
    conversationsBuilder._setResult({ data: null, error: null });

    const queryClient = createTestQueryClient();
    const invalidateSpy = jest.spyOn(queryClient, "invalidateQueries");

    const { result } = renderHook(
      () => useSendMessage("conversation-1"),
      { wrapper: createWrapper(queryClient) }
    );

    result.current.mutate("Test message");

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(invalidateSpy).toHaveBeenCalled();
  });

  it("should handle errors", async () => {
    const messagesBuilder = mockSupabase.from("messages");
    messagesBuilder.single.mockResolvedValue({
      data: null,
      error: new Error("Insert failed"),
    });

    const queryClient = createTestQueryClient();
    const { result } = renderHook(
      () => useSendMessage("conversation-1"),
      { wrapper: createWrapper(queryClient) }
    );

    result.current.mutate("Test message");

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
    const { result } = renderHook(
      () => useSendMessage("conversation-1"),
      { wrapper: createWrapper(queryClient) }
    );

    result.current.mutate("Test message");

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe("Not authenticated");
  });
});
