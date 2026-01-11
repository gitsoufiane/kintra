import React from "react";
import { fireEvent, waitFor, act } from "@testing-library/react-native";
import ConversationScreen from "@/app/messages/[id]";
import { renderWithProviders } from "../../mocks/testUtils";
import {
  createMockConversationWithDetails,
  createMockMessageWithSender,
  createMockProfile,
  createMockGame,
} from "../../mocks/data";
import type { ConversationWithDetails, MessageWithSender } from "@/types";

// Mock current user
const mockCurrentUser = {
  id: "current-user-id",
  email: "test@example.com",
  user_metadata: {
    display_name: "Current User",
    avatar_url: null,
  },
};

// Mock conversation data
const mockOtherUser = createMockProfile({
  id: "other-user-id",
  display_name: "Alice Johnson",
});

const mockConversation: ConversationWithDetails =
  createMockConversationWithDetails({
    id: "conversation-1",
    type: "direct",
    other_user: mockOtherUser,
  });

const mockMessages: MessageWithSender[] = [
  createMockMessageWithSender({
    id: "message-1",
    conversation_id: "conversation-1",
    sender_id: "other-user-id",
    content: "Hey, how are you?",
    sender: mockOtherUser,
    created_at: new Date().toISOString(),
  }),
  createMockMessageWithSender({
    id: "message-2",
    conversation_id: "conversation-1",
    sender_id: "current-user-id",
    content: "I'm doing great, thanks!",
    sender: createMockProfile({
      id: "current-user-id",
      display_name: "Current User",
    }),
    created_at: new Date().toISOString(),
  }),
];

// Mock the hooks
const mockUseConversation = jest.fn();
const mockUseMessages = jest.fn();
const mockSendMessage = jest.fn();
const mockMarkAsRead = jest.fn();

jest.mock("@/hooks/queries", () => ({
  useConversation: (id: string) => mockUseConversation(id),
  useMessages: (id: string) => mockUseMessages(id),
  useSendMessage: () => ({
    mutate: mockSendMessage,
    isPending: false,
  }),
  useMarkAsRead: () => ({
    mutate: mockMarkAsRead,
  }),
}));

// Mock expo-router
const mockSetOptions = jest.fn();
jest.mock("expo-router", () => ({
  useLocalSearchParams: () => ({ id: "conversation-1" }),
  useNavigation: () => ({
    setOptions: mockSetOptions,
  }),
}));

// Mock authStore
jest.mock("@/stores/authStore", () => ({
  useAuthStore: () => ({
    user: mockCurrentUser,
  }),
}));

// Mock react-native-safe-area-context
jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe("Conversation Screen", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Default mock implementations
    mockUseConversation.mockReturnValue({
      data: mockConversation,
      isLoading: false,
      error: null,
    });

    mockUseMessages.mockReturnValue({
      data: { pages: [mockMessages] },
      isLoading: false,
      fetchNextPage: jest.fn(),
      hasNextPage: false,
      isFetchingNextPage: false,
    });
  });

  describe("rendering", () => {
    it("renders message thread", async () => {
      const { getByText } = renderWithProviders(<ConversationScreen />);

      await waitFor(() => {
        expect(getByText("Hey, how are you?")).toBeTruthy();
        expect(getByText("I'm doing great, thanks!")).toBeTruthy();
      });
    });

    it("renders message input", async () => {
      const { getByPlaceholderText } = renderWithProviders(
        <ConversationScreen />,
      );

      await waitFor(() => {
        expect(getByPlaceholderText("Type a message...")).toBeTruthy();
      });
    });

    it("shows loading state while loading", async () => {
      mockUseConversation.mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
      });

      mockUseMessages.mockReturnValue({
        data: undefined,
        isLoading: true,
        fetchNextPage: jest.fn(),
        hasNextPage: false,
        isFetchingNextPage: false,
      });

      const { queryByText } = renderWithProviders(<ConversationScreen />);

      // Should not show messages while loading
      await waitFor(() => {
        expect(queryByText("Hey, how are you?")).toBeNull();
      });
    });

    it("shows empty state when no messages", async () => {
      mockUseMessages.mockReturnValue({
        data: { pages: [[]] },
        isLoading: false,
        fetchNextPage: jest.fn(),
        hasNextPage: false,
        isFetchingNextPage: false,
      });

      const { getByText } = renderWithProviders(<ConversationScreen />);

      await waitFor(() => {
        expect(
          getByText(
            "No messages yet. Send a message to start the conversation!",
          ),
        ).toBeTruthy();
      });
    });

    it("shows error state when conversation not found", async () => {
      mockUseConversation.mockReturnValue({
        data: null,
        isLoading: false,
        error: new Error("Not found"),
      });

      const { getByText } = renderWithProviders(<ConversationScreen />);

      await waitFor(() => {
        expect(getByText("Conversation not found")).toBeTruthy();
      });
    });
  });

  describe("sending messages", () => {
    it("sends message on submit", async () => {
      const { getByPlaceholderText, getByTestId } = renderWithProviders(
        <ConversationScreen />,
      );

      await waitFor(() => {
        expect(getByPlaceholderText("Type a message...")).toBeTruthy();
      });

      const input = getByPlaceholderText("Type a message...");

      // First type the message
      await act(async () => {
        fireEvent.changeText(input, "Hello there!");
      });

      // Then press send
      const sendButton = getByTestId("send-button");
      await act(async () => {
        fireEvent.press(sendButton);
      });

      expect(mockSendMessage).toHaveBeenCalledWith("Hello there!");
    });

    it("does not send empty message", async () => {
      const { getByPlaceholderText, getByTestId } = renderWithProviders(
        <ConversationScreen />,
      );

      await waitFor(() => {
        expect(getByPlaceholderText("Type a message...")).toBeTruthy();
      });

      const sendButton = getByTestId("send-button");

      // Try to press send without entering any text
      await act(async () => {
        fireEvent.press(sendButton);
      });

      expect(mockSendMessage).not.toHaveBeenCalled();
    });
  });

  describe("navigation header", () => {
    it("sets header title for direct conversation", async () => {
      renderWithProviders(<ConversationScreen />);

      await waitFor(() => {
        expect(mockSetOptions).toHaveBeenCalledWith({
          title: "Alice Johnson",
        });
      });
    });

    it("sets header title for game conversation", async () => {
      const mockGameConversation = createMockConversationWithDetails({
        id: "conversation-game",
        type: "game",
        game_id: "game-1",
        game: createMockGame({
          id: "game-1",
          title: "Friday Bowling",
          activity_type: "bowling",
        }),
      });

      mockUseConversation.mockReturnValue({
        data: mockGameConversation,
        isLoading: false,
        error: null,
      });

      renderWithProviders(<ConversationScreen />);

      await waitFor(() => {
        expect(mockSetOptions).toHaveBeenCalledWith({
          title: "🎳 Friday Bowling",
        });
      });
    });
  });

  describe("mark as read", () => {
    it("marks conversation as read on mount", async () => {
      renderWithProviders(<ConversationScreen />);

      await waitFor(() => {
        expect(mockMarkAsRead).toHaveBeenCalledWith("conversation-1");
      });
    });
  });
});
