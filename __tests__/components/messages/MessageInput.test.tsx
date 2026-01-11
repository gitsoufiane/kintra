import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { MessageInput } from "@/components/messages/MessageInput";

describe("MessageInput", () => {
  describe("rendering", () => {
    it("renders input field", () => {
      const onSend = jest.fn();
      const { getByPlaceholderText } = render(<MessageInput onSend={onSend} />);

      expect(getByPlaceholderText("Type a message...")).toBeTruthy();
    });

    it("renders with custom placeholder", () => {
      const onSend = jest.fn();
      const { getByPlaceholderText } = render(
        <MessageInput onSend={onSend} placeholder="Write something..." />,
      );

      expect(getByPlaceholderText("Write something...")).toBeTruthy();
    });

    it("renders send button", () => {
      const onSend = jest.fn();
      const { getByTestId } = render(<MessageInput onSend={onSend} />);

      expect(getByTestId("send-button")).toBeTruthy();
    });
  });

  describe("sending messages", () => {
    it("calls onSend with message content when send button pressed", () => {
      const onSend = jest.fn();
      const { getByPlaceholderText, getByTestId } = render(
        <MessageInput onSend={onSend} />,
      );

      const input = getByPlaceholderText("Type a message...");
      fireEvent.changeText(input, "Hello, world!");

      const sendButton = getByTestId("send-button");
      fireEvent.press(sendButton);

      expect(onSend).toHaveBeenCalledWith("Hello, world!");
    });

    it("does not call onSend for empty message", () => {
      const onSend = jest.fn();
      const { getByPlaceholderText, getByTestId } = render(
        <MessageInput onSend={onSend} />,
      );

      const input = getByPlaceholderText("Type a message...");
      fireEvent.changeText(input, "");

      const sendButton = getByTestId("send-button");
      fireEvent.press(sendButton);

      expect(onSend).not.toHaveBeenCalled();
    });

    it("does not call onSend for whitespace-only message", () => {
      const onSend = jest.fn();
      const { getByPlaceholderText, getByTestId } = render(
        <MessageInput onSend={onSend} />,
      );

      const input = getByPlaceholderText("Type a message...");
      fireEvent.changeText(input, "   ");

      const sendButton = getByTestId("send-button");
      fireEvent.press(sendButton);

      expect(onSend).not.toHaveBeenCalled();
    });

    it("trims message before sending", () => {
      const onSend = jest.fn();
      const { getByPlaceholderText, getByTestId } = render(
        <MessageInput onSend={onSend} />,
      );

      const input = getByPlaceholderText("Type a message...");
      fireEvent.changeText(input, "  Hello!  ");

      const sendButton = getByTestId("send-button");
      fireEvent.press(sendButton);

      expect(onSend).toHaveBeenCalledWith("Hello!");
    });

    it("clears input after sending", async () => {
      const onSend = jest.fn();
      const { getByPlaceholderText, getByTestId } = render(
        <MessageInput onSend={onSend} />,
      );

      const input = getByPlaceholderText("Type a message...");
      fireEvent.changeText(input, "Test message");

      const sendButton = getByTestId("send-button");
      fireEvent.press(sendButton);

      await waitFor(() => {
        expect(input.props.value).toBe("");
      });
    });
  });

  describe("disabled state", () => {
    it("disables input when disabled prop is true", () => {
      const onSend = jest.fn();
      const { getByPlaceholderText } = render(
        <MessageInput onSend={onSend} disabled={true} />,
      );

      const input = getByPlaceholderText("Type a message...");
      expect(input.props.editable).toBe(false);
    });

    it("does not call onSend when disabled even with text", () => {
      const onSend = jest.fn();
      const { getByPlaceholderText, getByTestId } = render(
        <MessageInput onSend={onSend} disabled={true} />,
      );

      const input = getByPlaceholderText("Type a message...");
      fireEvent.changeText(input, "Test message");

      const sendButton = getByTestId("send-button");
      fireEvent.press(sendButton);

      expect(onSend).not.toHaveBeenCalled();
    });

    it("enables input by default", () => {
      const onSend = jest.fn();
      const { getByPlaceholderText } = render(<MessageInput onSend={onSend} />);

      const input = getByPlaceholderText("Type a message...");
      expect(input.props.editable).toBe(true);
    });
  });
});
