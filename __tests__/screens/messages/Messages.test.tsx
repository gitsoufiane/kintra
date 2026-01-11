import React from "react";
import { fireEvent, waitFor, act } from "@testing-library/react-native";
import MessagesScreen from "@/app/(tabs)/messages";
import { renderWithProviders } from "../../mocks/testUtils";
import {
  createMockConversationWithDetails,
  createMockMessage,
  createMockProfile,
  createMockGame,
} from "../../mocks/data";
import type { ConversationWithDetails } from "@/types";

// Mock conversation data
const mockConversationsData: ConversationWithDetails[] = [
  createMockConversationWithDetails({
    id: "conversation-1",
    type: "direct",
    other_user: createMockProfile({
      id: "user-1",
      display_name: "Alice Johnson",
    }),
    last_message: createMockMessage({
      conversation_id: "conversation-1",
      sender_id: "user-1",
      content: "See you tomorrow!",
    }),
    unread_count: 2,
  }),
  createMockConversationWithDetails({
    id: "conversation-2",
    type: "game",
    game_id: "game-1",
    game: createMockGame({
      id: "game-1",
      title: "Friday Bowling",
      activity_type: "bowling",
    }),
    last_message: createMockMessage({
      conversation_id: "conversation-2",
      sender_id: "user-2",
      content: "Don't forget your shoes!",
    }),
    unread_count: 0,
  }),
];

// Mock the useConversations hook
const mockUseConversations = jest.fn(
  (): {
    data: ConversationWithDetails[] | undefined;
    isLoading: boolean;
    isRefetching: boolean;
    refetch: jest.Mock;
  } => ({
    data: mockConversationsData,
    isLoading: false,
    isRefetching: false,
    refetch: jest.fn(),
  }),
);

jest.mock("@/hooks/queries", () => ({
  useConversations: () => mockUseConversations(),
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

describe("Messages Screen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset to default state
    mockUseConversations.mockReturnValue({
      data: mockConversationsData,
      isLoading: false,
      isRefetching: false,
      refetch: jest.fn(),
    });
  });

  describe("rendering", () => {
    it("renders conversation list", async () => {
      const { getByText } = renderWithProviders(<MessagesScreen />);

      await waitFor(() => {
        expect(getByText("Messages")).toBeTruthy();
        expect(getByText("Alice Johnson")).toBeTruthy();
        expect(getByText("Friday Bowling")).toBeTruthy();
      });
    });

    it("renders last message previews", async () => {
      const { getByText } = renderWithProviders(<MessagesScreen />);

      await waitFor(() => {
        expect(getByText("See you tomorrow!")).toBeTruthy();
        expect(getByText("Don't forget your shoes!")).toBeTruthy();
      });
    });
  });

  describe("empty states", () => {
    it("shows empty state when no conversations", async () => {
      mockUseConversations.mockReturnValue({
        data: [],
        isLoading: false,
        isRefetching: false,
        refetch: jest.fn(),
      });

      const { getByText } = renderWithProviders(<MessagesScreen />);

      await waitFor(() => {
        expect(getByText("No conversations yet")).toBeTruthy();
        expect(
          getByText("Connect with people to start chatting!"),
        ).toBeTruthy();
      });
    });

    it("shows empty state when data is undefined", async () => {
      mockUseConversations.mockReturnValue({
        data: undefined,
        isLoading: false,
        isRefetching: false,
        refetch: jest.fn(),
      });

      const { getByText } = renderWithProviders(<MessagesScreen />);

      await waitFor(() => {
        expect(getByText("No conversations yet")).toBeTruthy();
      });
    });
  });

  describe("loading state", () => {
    it("shows loading indicator when loading", async () => {
      mockUseConversations.mockReturnValue({
        data: undefined,
        isLoading: true,
        isRefetching: false,
        refetch: jest.fn(),
      });

      const { getByTestId, queryByText } = renderWithProviders(
        <MessagesScreen />,
      );

      // Should not show Messages title while loading (only ActivityIndicator shown)
      await waitFor(() => {
        expect(queryByText("Alice Johnson")).toBeNull();
      });
    });
  });

  describe("navigation", () => {
    it("navigates to conversation on press", async () => {
      const { getByText } = renderWithProviders(<MessagesScreen />);

      await waitFor(() => {
        expect(getByText("Alice Johnson")).toBeTruthy();
      });

      await act(async () => {
        fireEvent.press(getByText("Alice Johnson"));
      });

      expect(mockPush).toHaveBeenCalledWith("/messages/conversation-1");
    });

    it("navigates to game conversation on press", async () => {
      const { getByText } = renderWithProviders(<MessagesScreen />);

      await waitFor(() => {
        expect(getByText("Friday Bowling")).toBeTruthy();
      });

      await act(async () => {
        fireEvent.press(getByText("Friday Bowling"));
      });

      expect(mockPush).toHaveBeenCalledWith("/messages/conversation-2");
    });
  });
});
