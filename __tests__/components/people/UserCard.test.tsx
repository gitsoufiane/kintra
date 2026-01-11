import React from "react";
import { render, fireEvent } from "@testing-library/react-native";
import { UserCard } from "@/components/people/UserCard";
import {
  createMockProfile,
  createMockProfileSkillLevel,
} from "../../mocks/data";
import { UserWithDistance } from "@/lib/queries/api/people";
import { Profile } from "@/types";

// Helper to create a UserWithDistance
function createMockUserWithDistance(
  overrides?: Partial<Profile> & { distance?: number },
): UserWithDistance {
  const { distance = 2.5, ...profileOverrides } = overrides || {};
  return {
    ...createMockProfile(profileOverrides),
    distance,
  };
}

// Mock lucide-react-native icons
jest.mock("lucide-react-native", () => ({
  MapPin: () => null,
}));

// Mock ConnectButton to avoid hook dependencies
jest.mock("@/components/people/ConnectButton", () => ({
  ConnectButton: () => null,
}));

describe("UserCard", () => {
  it("renders user name", () => {
    const user = createMockUserWithDistance({
      display_name: "Alice Johnson",
    });
    const onPress = jest.fn();

    const { getByText } = render(<UserCard user={user} onPress={onPress} />);

    expect(getByText("Alice Johnson")).toBeTruthy();
  });

  it("renders approximate distance", () => {
    const user = createMockUserWithDistance({
      distance: 3.5,
    });
    const onPress = jest.fn();

    const { getByText } = render(<UserCard user={user} onPress={onPress} />);

    // formatApproximateDistance returns "~3 km" for 3.5 km
    expect(getByText(/~3 km/)).toBeTruthy();
    expect(getByText(/away/)).toBeTruthy();
  });

  it("renders short distance correctly", () => {
    const user = createMockUserWithDistance({
      distance: 0.3,
    });
    const onPress = jest.fn();

    const { getByText } = render(<UserCard user={user} onPress={onPress} />);

    // Very close distances show "< 1 km"
    expect(getByText(/< 1 km/)).toBeTruthy();
    expect(getByText(/away/)).toBeTruthy();
  });

  it("calls onPress when pressed", () => {
    const user = createMockUserWithDistance({
      display_name: "Bob Smith",
    });
    const onPress = jest.fn();

    const { getByText } = render(<UserCard user={user} onPress={onPress} />);

    fireEvent.press(getByText("Bob Smith"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("renders user initials in avatar fallback", () => {
    const user = createMockUserWithDistance({
      display_name: "Charlie Brown",
      avatar_url: null,
    });
    const onPress = jest.fn();

    const { getByText } = render(<UserCard user={user} onPress={onPress} />);

    // Should show "CB" for Charlie Brown
    expect(getByText("CB")).toBeTruthy();
  });

  it("renders single initial for single name", () => {
    const user = createMockUserWithDistance({
      display_name: "Alice",
      avatar_url: null,
    });
    const onPress = jest.fn();

    const { getByText } = render(<UserCard user={user} onPress={onPress} />);

    expect(getByText("A")).toBeTruthy();
  });

  it("renders activity emoji and skill level when available", () => {
    const user = createMockUserWithDistance({
      preferred_activities: ["bowling"],
      skill_levels: [
        createMockProfileSkillLevel({
          activity_type: "bowling",
          skill_level: "beginner",
        }),
      ],
    });
    const onPress = jest.fn();

    const { getByText } = render(<UserCard user={user} onPress={onPress} />);

    // Should show bowling emoji and Beginner badge
    expect(getByText("🎳")).toBeTruthy();
    expect(getByText("Beginner")).toBeTruthy();
  });

  it("renders intermediate skill level", () => {
    const user = createMockUserWithDistance({
      preferred_activities: ["tennis"],
      skill_levels: [
        createMockProfileSkillLevel({
          activity_type: "tennis",
          skill_level: "intermediate",
        }),
      ],
    });
    const onPress = jest.fn();

    const { getByText } = render(<UserCard user={user} onPress={onPress} />);

    expect(getByText("🎾")).toBeTruthy();
    expect(getByText("Intermediate")).toBeTruthy();
  });

  it("renders advanced skill level", () => {
    const user = createMockUserWithDistance({
      preferred_activities: ["chess"],
      skill_levels: [
        createMockProfileSkillLevel({
          activity_type: "chess",
          skill_level: "advanced",
        }),
      ],
    });
    const onPress = jest.fn();

    const { getByText } = render(<UserCard user={user} onPress={onPress} />);

    expect(getByText("♟️")).toBeTruthy();
    expect(getByText("Advanced")).toBeTruthy();
  });

  it("does not render skill level when no matching skill levels", () => {
    const user = createMockUserWithDistance({
      preferred_activities: ["bowling"],
      skill_levels: [], // No skill levels
    });
    const onPress = jest.fn();

    const { queryByText } = render(<UserCard user={user} onPress={onPress} />);

    // Should not show skill level badges
    expect(queryByText("Beginner")).toBeNull();
    expect(queryByText("Intermediate")).toBeNull();
    expect(queryByText("Advanced")).toBeNull();
  });

  it("uses first skill level matching a preferred activity", () => {
    const user = createMockUserWithDistance({
      preferred_activities: ["tennis", "bowling"],
      skill_levels: [
        createMockProfileSkillLevel({
          activity_type: "bowling",
          skill_level: "beginner",
        }),
        createMockProfileSkillLevel({
          activity_type: "tennis",
          skill_level: "advanced",
        }),
      ],
    });
    const onPress = jest.fn();

    const { getByText } = render(<UserCard user={user} onPress={onPress} />);

    // Uses first skill_level that matches any preferred_activity (bowling is first in skill_levels)
    expect(getByText("🎳")).toBeTruthy();
    expect(getByText("Beginner")).toBeTruthy();
  });
});
