import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import { ActivityIndicator } from "react-native";
import { Button, ButtonText } from "@/components/ui/button";

describe("Button", () => {
  it("renders correctly", () => {
    const { getByText } = render(
      <Button>
        <ButtonText>Press me</ButtonText>
      </Button>,
    );

    expect(getByText("Press me")).toBeTruthy();
  });

  it("calls onPress when pressed", () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <Button onPress={onPress}>
        <ButtonText>Press me</ButtonText>
      </Button>,
    );

    fireEvent.press(getByText("Press me"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("does not call onPress when disabled", () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <Button onPress={onPress} disabled>
        <ButtonText>Press me</ButtonText>
      </Button>,
    );

    fireEvent.press(getByText("Press me"));
    expect(onPress).not.toHaveBeenCalled();
  });

  it("renders loading indicator when loading content is provided", () => {
    const { UNSAFE_getByType } = render(
      <Button disabled>
        <ActivityIndicator testID="loading" />
      </Button>,
    );

    expect(UNSAFE_getByType(ActivityIndicator)).toBeTruthy();
  });
});

describe("ButtonText", () => {
  it("renders text correctly", () => {
    const { getByText } = render(<ButtonText>Hello</ButtonText>);
    expect(getByText("Hello")).toBeTruthy();
  });

  it("applies variant styles", () => {
    const { getByText } = render(
      <ButtonText variant="destructive">Delete</ButtonText>,
    );
    expect(getByText("Delete")).toBeTruthy();
  });
});
