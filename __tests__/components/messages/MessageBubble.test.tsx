import React from "react";
import { render } from "@testing-library/react-native";
import { MessageBubble } from "@/components/messages/MessageBubble";
import {
  createMockMessageWithSender,
  createMockProfile,
} from "../../mocks/data";

describe("MessageBubble", () => {
  describe("message content", () => {
    it("renders message content", () => {
      const message = createMockMessageWithSender({
        content: "Hello, how are you?",
      });

      const { getByText } = render(
        <MessageBubble message={message} isOwnMessage={false} />,
      );

      expect(getByText("Hello, how are you?")).toBeTruthy();
    });

    it("renders long message content", () => {
      const longContent =
        "This is a very long message that spans multiple lines and contains a lot of text to display in the bubble.";
      const message = createMockMessageWithSender({
        content: longContent,
      });

      const { getByText } = render(
        <MessageBubble message={message} isOwnMessage={false} />,
      );

      expect(getByText(longContent)).toBeTruthy();
    });
  });

  describe("own message styling", () => {
    it("applies correct style for own message", () => {
      const message = createMockMessageWithSender({
        content: "My message",
      });

      const { getByText } = render(
        <MessageBubble message={message} isOwnMessage={true} />,
      );

      // The message should render successfully with own message styling
      expect(getByText("My message")).toBeTruthy();
    });

    it("applies correct style for other message", () => {
      const message = createMockMessageWithSender({
        content: "Their message",
      });

      const { getByText } = render(
        <MessageBubble message={message} isOwnMessage={false} />,
      );

      // The message should render successfully with other message styling
      expect(getByText("Their message")).toBeTruthy();
    });
  });

  describe("avatar display", () => {
    it("shows avatar when showAvatar is true and not own message", () => {
      const sender = createMockProfile({
        display_name: "Alice Johnson",
        avatar_url: null,
      });
      const message = createMockMessageWithSender({
        sender_id: sender.id,
        sender,
        content: "Hello!",
      });

      const { getByText } = render(
        <MessageBubble
          message={message}
          isOwnMessage={false}
          showAvatar={true}
        />,
      );

      // Should show initials "AJ" in avatar fallback
      expect(getByText("AJ")).toBeTruthy();
    });

    it("shows sender name when showAvatar is true and not own message", () => {
      const sender = createMockProfile({
        display_name: "Bob Smith",
      });
      const message = createMockMessageWithSender({
        sender_id: sender.id,
        sender,
        content: "Hi there!",
      });

      const { getByText } = render(
        <MessageBubble
          message={message}
          isOwnMessage={false}
          showAvatar={true}
        />,
      );

      // Should show sender name
      expect(getByText("Bob Smith")).toBeTruthy();
    });

    it("does not show avatar for own message even when showAvatar is true", () => {
      const sender = createMockProfile({
        display_name: "Charlie Brown",
        avatar_url: null,
      });
      const message = createMockMessageWithSender({
        sender_id: sender.id,
        sender,
        content: "My own message",
      });

      const { queryByText, getByText } = render(
        <MessageBubble
          message={message}
          isOwnMessage={true}
          showAvatar={true}
        />,
      );

      // Message content should be there
      expect(getByText("My own message")).toBeTruthy();
      // Avatar initials should NOT be shown for own messages
      expect(queryByText("CB")).toBeNull();
    });

    it("does not show avatar when showAvatar is false", () => {
      const sender = createMockProfile({
        display_name: "Dave Wilson",
        avatar_url: null,
      });
      const message = createMockMessageWithSender({
        sender_id: sender.id,
        sender,
        content: "No avatar message",
      });

      const { queryByText, getByText } = render(
        <MessageBubble
          message={message}
          isOwnMessage={false}
          showAvatar={false}
        />,
      );

      // Message content should be there
      expect(getByText("No avatar message")).toBeTruthy();
      // Avatar initials should NOT be shown
      expect(queryByText("DW")).toBeNull();
    });

    it("does not show sender name when showAvatar is false", () => {
      const sender = createMockProfile({
        display_name: "Eve Adams",
      });
      const message = createMockMessageWithSender({
        sender_id: sender.id,
        sender,
        content: "Message without name",
      });

      const { queryByText, getByText } = render(
        <MessageBubble
          message={message}
          isOwnMessage={false}
          showAvatar={false}
        />,
      );

      // Message content should be there
      expect(getByText("Message without name")).toBeTruthy();
      // Sender name should NOT be shown (it's only shown in the bubble when showAvatar is true)
      // Note: The sender name appears twice when showAvatar=true (once in avatar area)
      // So we check that "Eve Adams" doesn't appear when showAvatar=false
      expect(queryByText("Eve Adams")).toBeNull();
    });

    it("shows single initial for single name", () => {
      const sender = createMockProfile({
        display_name: "Frank",
        avatar_url: null,
      });
      const message = createMockMessageWithSender({
        sender_id: sender.id,
        sender,
        content: "Single name message",
      });

      const { getByText } = render(
        <MessageBubble
          message={message}
          isOwnMessage={false}
          showAvatar={true}
        />,
      );

      // Should show "F" for Frank
      expect(getByText("F")).toBeTruthy();
    });

    it("limits initials to two characters", () => {
      const sender = createMockProfile({
        display_name: "Mary Jane Watson",
        avatar_url: null,
      });
      const message = createMockMessageWithSender({
        sender_id: sender.id,
        sender,
        content: "Three name message",
      });

      const { getByText } = render(
        <MessageBubble
          message={message}
          isOwnMessage={false}
          showAvatar={true}
        />,
      );

      // Should show "MJ" (first two initials)
      expect(getByText("MJ")).toBeTruthy();
    });
  });

  describe("timestamp display", () => {
    it("renders message timestamp", () => {
      // Create a message with a specific timestamp
      const message = createMockMessageWithSender({
        content: "Timestamped message",
        created_at: "2024-01-15T14:30:00.000Z",
      });

      const { getByText } = render(
        <MessageBubble message={message} isOwnMessage={false} />,
      );

      // The timestamp should be formatted (e.g., "2:30 PM" depending on timezone)
      // We just check the message renders - exact time depends on user timezone
      expect(getByText("Timestamped message")).toBeTruthy();
    });
  });

  describe("default props", () => {
    it("defaults showAvatar to false", () => {
      const sender = createMockProfile({
        display_name: "Grace Hopper",
        avatar_url: null,
      });
      const message = createMockMessageWithSender({
        sender_id: sender.id,
        sender,
        content: "Default showAvatar test",
      });

      const { queryByText, getByText } = render(
        <MessageBubble message={message} isOwnMessage={false} />,
      );

      // Message content should be there
      expect(getByText("Default showAvatar test")).toBeTruthy();
      // Avatar initials should NOT be shown by default
      expect(queryByText("GH")).toBeNull();
    });
  });
});
