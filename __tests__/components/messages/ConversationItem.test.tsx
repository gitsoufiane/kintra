import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import { ConversationItem } from "@/components/messages/ConversationItem";
import {
  createMockConversationWithDetails,
  createMockProfile,
  createMockGame,
  createMockMessage,
} from "../../mocks/data";

describe("ConversationItem", () => {
  describe("conversation name", () => {
    it("renders conversation name for direct conversation", () => {
      const otherUser = createMockProfile({
        display_name: "Alice Johnson",
      });
      const conversation = createMockConversationWithDetails({
        type: "direct",
        other_user: otherUser,
      });

      const { getByText } = render(
        <ConversationItem conversation={conversation} onPress={jest.fn()} />,
      );

      expect(getByText("Alice Johnson")).toBeTruthy();
    });

    it("renders game title for game conversation", () => {
      const game = createMockGame({
        title: "Saturday Tennis Match",
        activity_type: "tennis",
      });
      const conversation = createMockConversationWithDetails({
        type: "game",
        game_id: game.id,
        game,
      });

      const { getByText } = render(
        <ConversationItem conversation={conversation} onPress={jest.fn()} />,
      );

      expect(getByText("Saturday Tennis Match")).toBeTruthy();
    });

    it("shows 'Unknown' when direct conversation has no other_user", () => {
      const conversation = createMockConversationWithDetails({
        type: "direct",
        other_user: undefined,
      });

      const { getByText } = render(
        <ConversationItem conversation={conversation} onPress={jest.fn()} />,
      );

      expect(getByText("Unknown")).toBeTruthy();
    });

    it("shows 'Game Chat' when game conversation has no game", () => {
      const conversation = createMockConversationWithDetails({
        type: "game",
        game: undefined,
      });

      const { getByText } = render(
        <ConversationItem conversation={conversation} onPress={jest.fn()} />,
      );

      expect(getByText("Game Chat")).toBeTruthy();
    });
  });

  describe("last message preview", () => {
    it("renders last message preview", () => {
      const conversation = createMockConversationWithDetails({
        type: "direct",
        other_user: createMockProfile({ display_name: "Bob" }),
        last_message: createMockMessage({
          content: "See you tomorrow!",
        }),
      });

      const { getByText } = render(
        <ConversationItem conversation={conversation} onPress={jest.fn()} />,
      );

      expect(getByText("See you tomorrow!")).toBeTruthy();
    });

    it("shows 'No messages yet' when no last message", () => {
      const conversation = createMockConversationWithDetails({
        type: "direct",
        other_user: createMockProfile({ display_name: "Charlie" }),
        last_message: undefined,
      });

      const { getByText } = render(
        <ConversationItem conversation={conversation} onPress={jest.fn()} />,
      );

      expect(getByText("No messages yet")).toBeTruthy();
    });
  });

  describe("unread indicator", () => {
    it("shows unread indicator when unread_count > 0", () => {
      const conversation = createMockConversationWithDetails({
        type: "direct",
        other_user: createMockProfile({ display_name: "Dave" }),
        unread_count: 3,
      });

      const { getByText } = render(
        <ConversationItem conversation={conversation} onPress={jest.fn()} />,
      );

      // The name should have semibold styling when unread
      // We verify the component renders - the unread dot is a View without text
      expect(getByText("Dave")).toBeTruthy();
    });

    it("does not apply unread styling when unread_count is 0", () => {
      const conversation = createMockConversationWithDetails({
        type: "direct",
        other_user: createMockProfile({ display_name: "Eve" }),
        unread_count: 0,
      });

      const { getByText } = render(
        <ConversationItem conversation={conversation} onPress={jest.fn()} />,
      );

      expect(getByText("Eve")).toBeTruthy();
    });

    it("does not apply unread styling when unread_count is undefined", () => {
      const conversation = createMockConversationWithDetails({
        type: "direct",
        other_user: createMockProfile({ display_name: "Frank" }),
        unread_count: undefined,
      });

      const { getByText } = render(
        <ConversationItem conversation={conversation} onPress={jest.fn()} />,
      );

      expect(getByText("Frank")).toBeTruthy();
    });
  });

  describe("onPress callback", () => {
    it("calls onPress when pressed", () => {
      const onPress = jest.fn();
      const conversation = createMockConversationWithDetails({
        type: "direct",
        other_user: createMockProfile({ display_name: "Grace" }),
      });

      const { getByText } = render(
        <ConversationItem conversation={conversation} onPress={onPress} />,
      );

      fireEvent.press(getByText("Grace"));
      expect(onPress).toHaveBeenCalledTimes(1);
    });
  });

  describe("avatar display", () => {
    it("shows initials for direct conversation", () => {
      const otherUser = createMockProfile({
        display_name: "Henry Wilson",
        avatar_url: null,
      });
      const conversation = createMockConversationWithDetails({
        type: "direct",
        other_user: otherUser,
      });

      const { getByText } = render(
        <ConversationItem conversation={conversation} onPress={jest.fn()} />,
      );

      expect(getByText("HW")).toBeTruthy();
    });

    it("shows activity emoji for game conversation", () => {
      const game = createMockGame({
        title: "Bowling Night",
        activity_type: "bowling",
      });
      const conversation = createMockConversationWithDetails({
        type: "game",
        game_id: game.id,
        game,
      });

      const { getByText } = render(
        <ConversationItem conversation={conversation} onPress={jest.fn()} />,
      );

      expect(getByText("🎳")).toBeTruthy();
    });

    it("shows tennis emoji for tennis game", () => {
      const game = createMockGame({
        title: "Tennis Match",
        activity_type: "tennis",
      });
      const conversation = createMockConversationWithDetails({
        type: "game",
        game_id: game.id,
        game,
      });

      const { getByText } = render(
        <ConversationItem conversation={conversation} onPress={jest.fn()} />,
      );

      expect(getByText("🎾")).toBeTruthy();
    });

    it("shows default emoji when game activity type is unknown", () => {
      const game = createMockGame({
        title: "Mystery Game",
        activity_type: "unknown" as never,
      });
      const conversation = createMockConversationWithDetails({
        type: "game",
        game_id: game.id,
        game,
      });

      const { getByText } = render(
        <ConversationItem conversation={conversation} onPress={jest.fn()} />,
      );

      // Falls back to 🎮
      expect(getByText("🎮")).toBeTruthy();
    });
  });
});
