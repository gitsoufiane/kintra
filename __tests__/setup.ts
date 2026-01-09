import "@testing-library/jest-native/extend-expect";
import { cleanup } from "@testing-library/react-native";
import { resetSupabaseMocks } from "./mocks/supabase";

// Clean up after each test
afterEach(() => {
  cleanup();
  resetSupabaseMocks();
});

// Mock console methods to reduce noise in tests
const originalConsoleError = console.error;
const originalConsoleWarn = console.warn;

beforeAll(() => {
  console.error = (...args: unknown[]) => {
    // Filter out known React Native warnings
    const message = args[0];
    if (
      typeof message === "string" &&
      (message.includes("Warning:") ||
        message.includes("ReactDOM.render") ||
        message.includes("act(...)"))
    ) {
      return;
    }
    originalConsoleError.apply(console, args);
  };

  console.warn = (...args: unknown[]) => {
    const message = args[0];
    if (
      typeof message === "string" &&
      (message.includes("Animated:") ||
        message.includes("componentWillReceiveProps") ||
        message.includes("componentWillMount"))
    ) {
      return;
    }
    originalConsoleWarn.apply(console, args);
  };
});

afterAll(() => {
  console.error = originalConsoleError;
  console.warn = originalConsoleWarn;
});

// Mock expo-router
jest.mock("expo-router", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    canGoBack: jest.fn(() => true),
    setParams: jest.fn(),
  }),
  useLocalSearchParams: () => ({}),
  useNavigation: () => ({
    setOptions: jest.fn(),
    navigate: jest.fn(),
    goBack: jest.fn(),
  }),
  usePathname: () => "/",
  useSegments: () => [],
  Link: ({ children }: { children: React.ReactNode }) => children,
  Stack: {
    Screen: () => null,
  },
  Tabs: {
    Screen: () => null,
  },
}));

// Mock expo-location
jest.mock("expo-location", () => ({
  requestForegroundPermissionsAsync: jest.fn(() =>
    Promise.resolve({ status: "granted" })
  ),
  getCurrentPositionAsync: jest.fn(() =>
    Promise.resolve({
      coords: {
        latitude: 37.7749,
        longitude: -122.4194,
        altitude: null,
        accuracy: 10,
        altitudeAccuracy: null,
        heading: null,
        speed: null,
      },
      timestamp: Date.now(),
    })
  ),
  Accuracy: {
    Lowest: 1,
    Low: 2,
    Balanced: 3,
    High: 4,
    Highest: 5,
    BestForNavigation: 6,
  },
  PermissionStatus: {
    UNDETERMINED: "undetermined",
    GRANTED: "granted",
    DENIED: "denied",
  },
  reverseGeocodeAsync: jest.fn(() =>
    Promise.resolve([
      {
        city: "San Francisco",
        region: "CA",
        country: "United States",
        street: "123 Main St",
        postalCode: "94102",
      },
    ])
  ),
}));

// Mock @/lib/supabase
jest.mock("@/lib/supabase", () => {
  const { mockSupabase } = require("./mocks/supabase");
  return { supabase: mockSupabase };
});

// Mock @rn-primitives/slot
jest.mock("@rn-primitives/slot", () => ({
  Pressable: jest.requireActual("react-native").Pressable,
}));

// Mock @rn-primitives/avatar
jest.mock("@rn-primitives/avatar", () => {
  const mockReact = require("react");
  const mockRN = require("react-native");
  return {
    Root: (props: { children: unknown }) =>
      mockReact.createElement(mockRN.View, { testID: "avatar-root" }, props.children),
    Image: (props: { source: { uri: string } }) =>
      mockReact.createElement(mockRN.Image, { source: props.source, testID: "avatar-image" }),
    Fallback: (props: { children: unknown }) =>
      mockReact.createElement(mockRN.View, { testID: "avatar-fallback" }, props.children),
  };
});
