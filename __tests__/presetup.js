/**
 * This file runs BEFORE jest-expo setup to mock modules that cause issues
 */

// Mock the expo winter ImportMetaRegistry which uses import.meta
jest.mock("expo/src/winter/ImportMetaRegistry", () => ({
  ImportMetaRegistry: {
    url: "http://localhost:8081",
  },
}));

// Mock getBundleUrl to avoid issues
jest.mock("expo/src/utils/getBundleUrl", () => ({
  getBundleUrl: () => "http://localhost:8081",
}));

// Mock @ungap/structured-clone which has import issues in jest
jest.mock("@ungap/structured-clone", () => ({
  default: (value) => JSON.parse(JSON.stringify(value)),
  __esModule: true,
}));

// Mock react-native-worklets to prevent initialization errors
jest.mock("react-native-worklets", () => ({
  useWorklet: jest.fn(),
  createWorklet: jest.fn(),
}));

// Mock react-native-reanimated
jest.mock("react-native-reanimated", () => {
  const { View, Text, Image, ScrollView } = require("react-native");

  const mockAnimated = {
    View: View,
    Text: Text,
    Image: Image,
    ScrollView: ScrollView,
    createAnimatedComponent: (comp) => comp,
  };

  // Set displayName for components
  mockAnimated.View.displayName = "Animated.View";
  mockAnimated.Text.displayName = "Animated.Text";

  return {
    __esModule: true,
    default: mockAnimated,
    createAnimatedComponent: (comp) => comp,
    useSharedValue: (val) => ({ value: val }),
    useAnimatedStyle: (fn) => {
      try {
        return fn() || {};
      } catch {
        return {};
      }
    },
    withTiming: (val) => val,
    withSpring: (val) => val,
    withDelay: (delay, val) => val,
    interpolate: jest.fn((val) => val),
    Easing: {
      linear: jest.fn(),
      ease: jest.fn(),
      bezier: jest.fn(() => jest.fn()),
    },
    runOnJS: (fn) => fn,
    runOnUI: (fn) => fn,
  };
});
