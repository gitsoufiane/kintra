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

// Mock lucide-react-native - comprehensive mock with displayName
jest.mock("lucide-react-native", () => {
  const mockReact = require("react");
  const mockRN = require("react-native");

  const mockCreateIconMock = (name: string) => {
    const MockIcon = (props: { size?: number; color?: string }) =>
      mockReact.createElement(mockRN.View, {
        testID: `icon-${name.toLowerCase()}`,
        ...props,
      });
    MockIcon.displayName = name;
    return MockIcon;
  };

  return {
    Calendar: mockCreateIconMock("Calendar"),
    MapPin: mockCreateIconMock("MapPin"),
    Users: mockCreateIconMock("Users"),
    Settings: mockCreateIconMock("Settings"),
    Check: mockCreateIconMock("Check"),
    ChevronDown: mockCreateIconMock("ChevronDown"),
    ChevronUp: mockCreateIconMock("ChevronUp"),
    ChevronRight: mockCreateIconMock("ChevronRight"),
    ChevronLeft: mockCreateIconMock("ChevronLeft"),
    X: mockCreateIconMock("X"),
    Plus: mockCreateIconMock("Plus"),
    Minus: mockCreateIconMock("Minus"),
    Send: mockCreateIconMock("Send"),
    Search: mockCreateIconMock("Search"),
    User: mockCreateIconMock("User"),
    Bell: mockCreateIconMock("Bell"),
    Home: mockCreateIconMock("Home"),
    MessageSquare: mockCreateIconMock("MessageSquare"),
    Clock: mockCreateIconMock("Clock"),
    Star: mockCreateIconMock("Star"),
    Heart: mockCreateIconMock("Heart"),
    Trash: mockCreateIconMock("Trash"),
    Edit: mockCreateIconMock("Edit"),
    Camera: mockCreateIconMock("Camera"),
    Image: mockCreateIconMock("Image"),
    Upload: mockCreateIconMock("Upload"),
    Download: mockCreateIconMock("Download"),
    RefreshCw: mockCreateIconMock("RefreshCw"),
    AlertCircle: mockCreateIconMock("AlertCircle"),
    Info: mockCreateIconMock("Info"),
    HelpCircle: mockCreateIconMock("HelpCircle"),
    Eye: mockCreateIconMock("Eye"),
    EyeOff: mockCreateIconMock("EyeOff"),
    LogOut: mockCreateIconMock("LogOut"),
    Shield: mockCreateIconMock("Shield"),
    Mail: mockCreateIconMock("Mail"),
    Phone: mockCreateIconMock("Phone"),
    Link: mockCreateIconMock("Link"),
    ExternalLink: mockCreateIconMock("ExternalLink"),
    Filter: mockCreateIconMock("Filter"),
    SortAsc: mockCreateIconMock("SortAsc"),
    SortDesc: mockCreateIconMock("SortDesc"),
    Menu: mockCreateIconMock("Menu"),
    MoreHorizontal: mockCreateIconMock("MoreHorizontal"),
    MoreVertical: mockCreateIconMock("MoreVertical"),
    ArrowLeft: mockCreateIconMock("ArrowLeft"),
    ArrowRight: mockCreateIconMock("ArrowRight"),
    Copy: mockCreateIconMock("Copy"),
    Share: mockCreateIconMock("Share"),
    FileText: mockCreateIconMock("FileText"),
    Folder: mockCreateIconMock("Folder"),
    Lock: mockCreateIconMock("Lock"),
    Unlock: mockCreateIconMock("Unlock"),
    Crown: mockCreateIconMock("Crown"),
  };
});

// Mock expo-location
jest.mock("expo-location", () => ({
  requestForegroundPermissionsAsync: jest.fn(() =>
    Promise.resolve({ status: "granted" }),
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
    }),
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
    ]),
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
      mockReact.createElement(
        mockRN.View,
        { testID: "avatar-root" },
        props.children,
      ),
    Image: (props: { source: { uri: string } }) =>
      mockReact.createElement(mockRN.Image, {
        source: props.source,
        testID: "avatar-image",
      }),
    Fallback: (props: { children: unknown }) =>
      mockReact.createElement(
        mockRN.View,
        { testID: "avatar-fallback" },
        props.children,
      ),
  };
});

// Mock @rn-primitives/select
jest.mock("@rn-primitives/select", () => {
  const mockReact = require("react");
  const mockRN = require("react-native");
  return {
    Root: (props: {
      children: unknown;
      value?: { value: string };
      onValueChange?: (val: { value: string }) => void;
    }) =>
      mockReact.createElement(
        mockRN.View,
        { testID: "select-root" },
        props.children,
      ),
    Trigger: (props: { children: unknown }) =>
      mockReact.createElement(
        mockRN.Pressable,
        { testID: "select-trigger" },
        props.children,
      ),
    Value: (props: { placeholder?: string }) =>
      mockReact.createElement(
        mockRN.Text,
        { testID: "select-value" },
        props.placeholder || "Select",
      ),
    Portal: (props: { children: unknown }) =>
      mockReact.createElement(
        mockRN.View,
        { testID: "select-portal" },
        props.children,
      ),
    Overlay: (props: { children: unknown }) =>
      mockReact.createElement(
        mockRN.View,
        { testID: "select-overlay" },
        props.children,
      ),
    Content: (props: { children: unknown }) =>
      mockReact.createElement(
        mockRN.View,
        { testID: "select-content" },
        props.children,
      ),
    ScrollUpButton: () => null,
    ScrollDownButton: () => null,
    Viewport: (props: { children: unknown }) =>
      mockReact.createElement(
        mockRN.View,
        { testID: "select-viewport" },
        props.children,
      ),
    Group: (props: { children: unknown }) =>
      mockReact.createElement(
        mockRN.View,
        { testID: "select-group" },
        props.children,
      ),
    Label: (props: { children: unknown }) =>
      mockReact.createElement(
        mockRN.Text,
        { testID: "select-label" },
        props.children,
      ),
    Item: (props: { children: unknown; value: string }) =>
      mockReact.createElement(
        mockRN.Pressable,
        { testID: `select-item-${props.value}` },
        props.children,
      ),
    ItemText: (props: { children: unknown }) =>
      mockReact.createElement(
        mockRN.Text,
        { testID: "select-item-text" },
        props.children,
      ),
    ItemIndicator: (props: { children: unknown }) =>
      mockReact.createElement(
        mockRN.View,
        { testID: "select-item-indicator" },
        props.children,
      ),
    Separator: () => null,
  };
});
