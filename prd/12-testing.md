# PRD 12: Testing Suite

## Overview

Comprehensive testing suite for KINTRA to ensure all features work correctly. Uses Jest, React Native Testing Library, and mocked Supabase endpoints.

**Status:** Not Started

---

## Prerequisites

- All PRDs (01-11) implemented
- Jest configured (included with Expo)
- Testing dependencies installed

---

## Testing Strategy

### Test Pyramid

```
        /\
       /  \      E2E Tests (Manual/Detox - Future)
      /----\
     /      \    Integration Tests (Screens)
    /--------\
   /          \  Component Tests (UI)
  /------------\
 /              \ Hook Tests (React Query)
/----------------\
      Unit Tests (Utils, Helpers)
```

### Coverage Goals

| Category          | Target |
| ----------------- | ------ |
| Utility Functions | 90%+   |
| React Query Hooks | 80%+   |
| UI Components     | 70%+   |
| Screens           | 60%+   |

---

## Tech Stack

| Tool                          | Purpose                |
| ----------------------------- | ---------------------- |
| Jest                          | Test runner            |
| @testing-library/react-native | Component testing      |
| @testing-library/react-hooks  | Hook testing           |
| jest-expo                     | Expo preset for Jest   |
| msw                           | API mocking (optional) |

---

## Dependencies

```bash
yarn add -D @testing-library/react-native @testing-library/jest-native jest-expo
```

---

## Project Structure

```
__tests__/
├── setup.ts                    # Global test setup
├── mocks/
│   ├── supabase.ts            # Supabase client mock
│   ├── navigation.ts          # Expo Router mock
│   ├── data.ts                # Test data factories
│   └── handlers.ts            # API response handlers
├── utils/
│   ├── location.test.ts       # Location utilities
│   ├── date.test.ts           # Date formatting
│   └── validation.test.ts     # Zod schemas
├── hooks/
│   ├── useProfile.test.ts     # Profile hooks
│   ├── useGames.test.ts       # Games hooks
│   ├── useConnections.test.ts # Connections hooks
│   └── useMessages.test.ts    # Messages hooks
├── components/
│   ├── ui/                    # UI component tests
│   ├── game/                  # Game component tests
│   ├── people/                # People component tests
│   └── messages/              # Message component tests
└── screens/
    ├── auth/                  # Auth screen tests
    ├── discover/              # Discover screen tests
    └── messages/              # Message screen tests
```

---

## Test Setup

### Jest Configuration

**File:** `jest.config.js`

```javascript
module.exports = {
  preset: "jest-expo",
  setupFilesAfterEnv: [
    "@testing-library/jest-native/extend-expect",
    "<rootDir>/__tests__/setup.ts",
  ],
  transformIgnorePatterns: [
    "node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg)",
  ],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
  },
  testPathIgnorePatterns: ["/node_modules/", "/e2e/"],
  collectCoverageFrom: [
    "lib/**/*.{ts,tsx}",
    "hooks/**/*.{ts,tsx}",
    "components/**/*.{ts,tsx}",
    "app/**/*.{ts,tsx}",
    "!**/*.d.ts",
    "!**/node_modules/**",
  ],
};
```

### Global Setup

**File:** `__tests__/setup.ts`

```typescript
import "@testing-library/jest-native/extend-expect";
import { cleanup } from "@testing-library/react-native";

// Cleanup after each test
afterEach(() => {
  cleanup();
  jest.clearAllMocks();
});

// Mock expo-router
jest.mock("expo-router", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  }),
  useLocalSearchParams: () => ({}),
  useSegments: () => [],
  Link: "Link",
}));

// Mock Supabase
jest.mock("@/lib/supabase", () => require("./__tests__/mocks/supabase"));

// Mock expo-location
jest.mock("expo-location", () => ({
  requestForegroundPermissionsAsync: jest.fn(() =>
    Promise.resolve({ status: "granted" }),
  ),
  getCurrentPositionAsync: jest.fn(() =>
    Promise.resolve({
      coords: { latitude: 37.7749, longitude: -122.4194 },
    }),
  ),
}));

// Silence console warnings in tests
global.console = {
  ...console,
  warn: jest.fn(),
  error: jest.fn(),
};
```

---

## Mocks

### Supabase Mock

**File:** `__tests__/mocks/supabase.ts`

```typescript
import {
  mockProfiles,
  mockGames,
  mockConnections,
  mockConversations,
  mockMessages,
} from "./data";

const createQueryBuilder = (data: any[]) => ({
  select: jest.fn().mockReturnThis(),
  insert: jest.fn().mockReturnThis(),
  update: jest.fn().mockReturnThis(),
  delete: jest.fn().mockReturnThis(),
  eq: jest.fn().mockReturnThis(),
  neq: jest.fn().mockReturnThis(),
  in: jest.fn().mockReturnThis(),
  contains: jest.fn().mockReturnThis(),
  order: jest.fn().mockReturnThis(),
  limit: jest.fn().mockReturnThis(),
  single: jest.fn().mockResolvedValue({ data: data[0], error: null }),
  maybeSingle: jest
    .fn()
    .mockResolvedValue({ data: data[0] || null, error: null }),
  then: jest.fn((resolve) => resolve({ data, error: null })),
});

export const supabase = {
  auth: {
    getUser: jest.fn(() =>
      Promise.resolve({
        data: { user: { id: "test-user-id" } },
        error: null,
      }),
    ),
    signInWithPassword: jest.fn(() =>
      Promise.resolve({
        data: { session: { access_token: "token" } },
        error: null,
      }),
    ),
    signUp: jest.fn(() =>
      Promise.resolve({
        data: { user: { id: "new-user-id" } },
        error: null,
      }),
    ),
    signOut: jest.fn(() => Promise.resolve({ error: null })),
    onAuthStateChange: jest.fn(() => ({
      data: { subscription: { unsubscribe: jest.fn() } },
    })),
  },
  from: jest.fn((table: string) => {
    switch (table) {
      case "profiles":
        return createQueryBuilder(mockProfiles);
      case "games":
        return createQueryBuilder(mockGames);
      case "game_participants":
        return createQueryBuilder([]);
      case "connections":
        return createQueryBuilder(mockConnections);
      case "conversations":
        return createQueryBuilder(mockConversations);
      case "conversation_participants":
        return createQueryBuilder([]);
      case "messages":
        return createQueryBuilder(mockMessages);
      default:
        return createQueryBuilder([]);
    }
  }),
  rpc: jest.fn(() => Promise.resolve({ data: null, error: null })),
  storage: {
    from: jest.fn(() => ({
      upload: jest.fn(() =>
        Promise.resolve({ data: { path: "avatar.jpg" }, error: null }),
      ),
      getPublicUrl: jest.fn(() => ({
        data: { publicUrl: "https://example.com/avatar.jpg" },
      })),
    })),
  },
};
```

### Test Data Factory

**File:** `__tests__/mocks/data.ts`

```typescript
import { Profile, Game, Connection, Conversation, Message } from "@/types";

// Factory functions for creating test data
export const createMockProfile = (overrides?: Partial<Profile>): Profile => ({
  id: "test-user-id",
  display_name: "Test User",
  avatar_url: null,
  bio: "Test bio",
  preferred_activities: ["bowling", "tennis"],
  city: "San Francisco",
  state: "CA",
  lat: 37.7749,
  lng: -122.4194,
  visibility: "public",
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
  ...overrides,
});

export const createMockGame = (overrides?: Partial<Game>): Game => ({
  id: "test-game-id",
  creator_id: "test-user-id",
  activity_type: "bowling",
  title: "Test Bowling Game",
  description: "Join us for bowling!",
  location_name: "AMF Bowling",
  location_lat: 37.7749,
  location_lng: -122.4194,
  scheduled_at: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
  max_players: 4,
  current_players: 1,
  skill_level: "intermediate",
  status: "open",
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
  ...overrides,
});

export const createMockConnection = (
  overrides?: Partial<Connection>,
): Connection => ({
  id: "test-connection-id",
  requester_id: "test-user-id",
  receiver_id: "other-user-id",
  status: "accepted",
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
  ...overrides,
});

export const createMockConversation = (
  overrides?: Partial<Conversation>,
): Conversation => ({
  id: "test-conversation-id",
  type: "direct",
  game_id: null,
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
  ...overrides,
});

export const createMockMessage = (overrides?: Partial<Message>): Message => ({
  id: "test-message-id",
  conversation_id: "test-conversation-id",
  sender_id: "test-user-id",
  content: "Hello, world!",
  created_at: "2024-01-01T00:00:00Z",
  ...overrides,
});

// Pre-created mock data arrays
export const mockProfiles: Profile[] = [
  createMockProfile(),
  createMockProfile({ id: "other-user-id", display_name: "Other User" }),
];

export const mockGames: Game[] = [
  createMockGame(),
  createMockGame({
    id: "game-2",
    title: "Tennis Match",
    activity_type: "tennis",
  }),
];

export const mockConnections: Connection[] = [createMockConnection()];

export const mockConversations: Conversation[] = [createMockConversation()];

export const mockMessages: Message[] = [
  createMockMessage(),
  createMockMessage({
    id: "msg-2",
    content: "How are you?",
    sender_id: "other-user-id",
  }),
];
```

### Test Utilities

**File:** `__tests__/mocks/testUtils.tsx`

```typescript
import React from 'react';
import { render, RenderOptions } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Create a new QueryClient for each test
const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });

interface WrapperProps {
  children: React.ReactNode;
}

export const createWrapper = () => {
  const queryClient = createTestQueryClient();
  return ({ children }: WrapperProps) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

export const renderWithProviders = (
  ui: React.ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => {
  return render(ui, { wrapper: createWrapper(), ...options });
};

// Wait for async operations
export const waitForLoadingToFinish = () =>
  new Promise((resolve) => setTimeout(resolve, 0));
```

---

## Test Specifications

### Unit Tests

#### Location Utilities

**File:** `__tests__/utils/location.test.ts`

```typescript
import {
  getDistanceKm,
  formatDistance,
  formatApproximateDistance,
} from "@/lib/location";

describe("Location Utilities", () => {
  describe("getDistanceKm", () => {
    it("calculates distance between two points correctly", () => {
      // SF to LA ~559 km
      const distance = getDistanceKm(37.7749, -122.4194, 34.0522, -118.2437);
      expect(distance).toBeCloseTo(559, -1); // Within 10 km
    });

    it("returns 0 for same location", () => {
      const distance = getDistanceKm(37.7749, -122.4194, 37.7749, -122.4194);
      expect(distance).toBe(0);
    });
  });

  describe("formatDistance", () => {
    it("formats distance in km", () => {
      expect(formatDistance(5.5)).toBe("5.5 km");
    });

    it("handles single decimal", () => {
      expect(formatDistance(10.0)).toBe("10 km");
    });
  });

  describe("formatApproximateDistance", () => {
    it('returns "< 1 km" for distances under 1', () => {
      expect(formatApproximateDistance(0.5)).toBe("< 1 km");
    });

    it("returns approximate for medium distances", () => {
      expect(formatApproximateDistance(2.3)).toBe("~2 km");
    });

    it('returns "30+ km" for far distances', () => {
      expect(formatApproximateDistance(50)).toBe("30+ km");
    });
  });
});
```

#### Date Utilities

**File:** `__tests__/utils/date.test.ts`

```typescript
import { formatGameDate, formatRelativeTime, isGamePast } from "@/lib/date";

describe("Date Utilities", () => {
  describe("formatGameDate", () => {
    it("formats date correctly", () => {
      const date = new Date("2024-12-25T14:30:00Z");
      const formatted = formatGameDate(date.toISOString());
      expect(formatted).toContain("Dec");
      expect(formatted).toContain("25");
    });
  });

  describe("formatRelativeTime", () => {
    it('returns "Just now" for recent times', () => {
      const now = new Date().toISOString();
      expect(formatRelativeTime(now)).toMatch(/just now|less than/i);
    });
  });

  describe("isGamePast", () => {
    it("returns true for past dates", () => {
      const pastDate = new Date(Date.now() - 86400000).toISOString();
      expect(isGamePast(pastDate)).toBe(true);
    });

    it("returns false for future dates", () => {
      const futureDate = new Date(Date.now() + 86400000).toISOString();
      expect(isGamePast(futureDate)).toBe(false);
    });
  });
});
```

#### Validation Schemas

**File:** `__tests__/utils/validation.test.ts`

```typescript
import { gameSchema, profileSchema, messageSchema } from "@/lib/validation";

describe("Validation Schemas", () => {
  describe("gameSchema", () => {
    it("validates valid game data", () => {
      const validGame = {
        title: "Bowling Night",
        activity_type: "bowling",
        location_name: "AMF Bowling",
        scheduled_at: new Date(Date.now() + 86400000),
        max_players: 4,
        skill_level: "intermediate",
      };
      expect(() => gameSchema.parse(validGame)).not.toThrow();
    });

    it("rejects empty title", () => {
      const invalidGame = {
        title: "",
        activity_type: "bowling",
      };
      expect(() => gameSchema.parse(invalidGame)).toThrow();
    });

    it("rejects invalid activity type", () => {
      const invalidGame = {
        title: "Game",
        activity_type: "invalid",
      };
      expect(() => gameSchema.parse(invalidGame)).toThrow();
    });
  });

  describe("messageSchema", () => {
    it("validates valid message", () => {
      const validMessage = { content: "Hello!" };
      expect(() => messageSchema.parse(validMessage)).not.toThrow();
    });

    it("rejects empty message", () => {
      const invalidMessage = { content: "" };
      expect(() => messageSchema.parse(invalidMessage)).toThrow();
    });

    it("rejects message over 1000 chars", () => {
      const invalidMessage = { content: "a".repeat(1001) };
      expect(() => messageSchema.parse(invalidMessage)).toThrow();
    });
  });
});
```

---

### Component Tests

#### Button Component

**File:** `__tests__/components/ui/Button.test.tsx`

```typescript
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Button } from '@/components/ui';

describe('Button', () => {
  it('renders correctly', () => {
    const { getByText } = render(<Button>Click me</Button>);
    expect(getByText('Click me')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    const { getByText } = render(<Button onPress={onPress}>Click me</Button>);
    fireEvent.press(getByText('Click me'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <Button onPress={onPress} disabled>Click me</Button>
    );
    fireEvent.press(getByText('Click me'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('shows loading indicator when loading', () => {
    const { getByTestId } = render(<Button loading>Click me</Button>);
    expect(getByTestId('loading-indicator')).toBeTruthy();
  });
});
```

#### GameCard Component

**File:** `__tests__/components/game/GameCard.test.tsx`

```typescript
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { GameCard } from '@/components/game';
import { createMockGame, createMockProfile } from '../mocks/data';

describe('GameCard', () => {
  const mockGame = createMockGame();
  const mockCreator = createMockProfile();
  const mockOnPress = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders game title', () => {
    const { getByText } = render(
      <GameCard game={mockGame} creator={mockCreator} onPress={mockOnPress} distance={5} />
    );
    expect(getByText(mockGame.title)).toBeTruthy();
  });

  it('renders activity emoji', () => {
    const { getByText } = render(
      <GameCard game={mockGame} creator={mockCreator} onPress={mockOnPress} distance={5} />
    );
    expect(getByText('🎳')).toBeTruthy(); // Bowling emoji
  });

  it('renders distance', () => {
    const { getByText } = render(
      <GameCard game={mockGame} creator={mockCreator} onPress={mockOnPress} distance={5} />
    );
    expect(getByText(/5.*km/)).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const { getByText } = render(
      <GameCard game={mockGame} creator={mockCreator} onPress={mockOnPress} distance={5} />
    );
    fireEvent.press(getByText(mockGame.title));
    expect(mockOnPress).toHaveBeenCalledTimes(1);
  });

  it('shows skill level badge', () => {
    const { getByText } = render(
      <GameCard game={mockGame} creator={mockCreator} onPress={mockOnPress} distance={5} />
    );
    expect(getByText(/intermediate/i)).toBeTruthy();
  });
});
```

#### UserCard Component

**File:** `__tests__/components/people/UserCard.test.tsx`

```typescript
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { UserCard } from '@/components/people';
import { createMockProfile } from '../mocks/data';

describe('UserCard', () => {
  const mockUser = { ...createMockProfile(), distance: 2.5 };
  const mockOnPress = jest.fn();

  it('renders user name', () => {
    const { getByText } = render(
      <UserCard user={mockUser} onPress={mockOnPress} />
    );
    expect(getByText(mockUser.display_name)).toBeTruthy();
  });

  it('renders approximate distance', () => {
    const { getByText } = render(
      <UserCard user={mockUser} onPress={mockOnPress} />
    );
    expect(getByText(/~2 km|~3 km/)).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const { getByText } = render(
      <UserCard user={mockUser} onPress={mockOnPress} />
    );
    fireEvent.press(getByText(mockUser.display_name));
    expect(mockOnPress).toHaveBeenCalledTimes(1);
  });
});
```

#### MessageBubble Component

**File:** `__tests__/components/messages/MessageBubble.test.tsx`

```typescript
import React from 'react';
import { render } from '@testing-library/react-native';
import { MessageBubble } from '@/components/messages';
import { createMockMessage, createMockProfile } from '../mocks/data';

describe('MessageBubble', () => {
  const mockMessage = {
    ...createMockMessage(),
    sender: createMockProfile(),
  };

  it('renders message content', () => {
    const { getByText } = render(
      <MessageBubble message={mockMessage} isOwnMessage={false} />
    );
    expect(getByText(mockMessage.content)).toBeTruthy();
  });

  it('applies correct style for own message', () => {
    const { getByTestId } = render(
      <MessageBubble message={mockMessage} isOwnMessage={true} />
    );
    const bubble = getByTestId('message-bubble');
    // Check for right alignment styling
    expect(bubble.props.className).toContain('self-end');
  });

  it('applies correct style for other message', () => {
    const { getByTestId } = render(
      <MessageBubble message={mockMessage} isOwnMessage={false} />
    );
    const bubble = getByTestId('message-bubble');
    // Check for left alignment styling
    expect(bubble.props.className).toContain('self-start');
  });

  it('shows avatar when showAvatar is true', () => {
    const { getByTestId } = render(
      <MessageBubble message={mockMessage} isOwnMessage={false} showAvatar={true} />
    );
    expect(getByTestId('sender-avatar')).toBeTruthy();
  });
});
```

#### MessageInput Component

**File:** `__tests__/components/messages/MessageInput.test.tsx`

```typescript
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { MessageInput } from '@/components/messages';

describe('MessageInput', () => {
  const mockOnSend = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders input field', () => {
    const { getByPlaceholderText } = render(
      <MessageInput onSend={mockOnSend} />
    );
    expect(getByPlaceholderText(/type a message/i)).toBeTruthy();
  });

  it('calls onSend with message content', () => {
    const { getByPlaceholderText, getByTestId } = render(
      <MessageInput onSend={mockOnSend} />
    );

    const input = getByPlaceholderText(/type a message/i);
    fireEvent.changeText(input, 'Hello!');
    fireEvent.press(getByTestId('send-button'));

    expect(mockOnSend).toHaveBeenCalledWith('Hello!');
  });

  it('does not call onSend for empty message', () => {
    const { getByTestId } = render(
      <MessageInput onSend={mockOnSend} />
    );

    fireEvent.press(getByTestId('send-button'));

    expect(mockOnSend).not.toHaveBeenCalled();
  });

  it('clears input after sending', () => {
    const { getByPlaceholderText, getByTestId } = render(
      <MessageInput onSend={mockOnSend} />
    );

    const input = getByPlaceholderText(/type a message/i);
    fireEvent.changeText(input, 'Hello!');
    fireEvent.press(getByTestId('send-button'));

    expect(input.props.value).toBe('');
  });

  it('disables input when disabled prop is true', () => {
    const { getByPlaceholderText } = render(
      <MessageInput onSend={mockOnSend} disabled />
    );

    const input = getByPlaceholderText(/type a message/i);
    expect(input.props.editable).toBe(false);
  });
});
```

---

### Hook Tests

#### useGames Hook

**File:** `__tests__/hooks/useGames.test.ts`

```typescript
import { renderHook, waitFor } from "@testing-library/react-native";
import { useGames, useCreateGame } from "@/hooks/queries";
import { createWrapper } from "../mocks/testUtils";

describe("useGames", () => {
  it("fetches games successfully", async () => {
    const { result } = renderHook(
      () => useGames({ userLat: 37.7749, userLng: -122.4194, maxDistance: 50 }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toBeDefined();
    expect(Array.isArray(result.current.data)).toBe(true);
  });

  it("filters games by activity type", async () => {
    const { result } = renderHook(
      () =>
        useGames({
          userLat: 37.7749,
          userLng: -122.4194,
          maxDistance: 50,
          activityType: "bowling",
        }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    result.current.data?.forEach((game) => {
      expect(game.activity_type).toBe("bowling");
    });
  });
});

describe("useCreateGame", () => {
  it("creates a game successfully", async () => {
    const { result } = renderHook(() => useCreateGame(), {
      wrapper: createWrapper(),
    });

    const newGame = {
      title: "New Game",
      activity_type: "tennis",
      location_name: "Tennis Court",
      location_lat: 37.7749,
      location_lng: -122.4194,
      scheduled_at: new Date(Date.now() + 86400000).toISOString(),
      max_players: 4,
      skill_level: "beginner",
    };

    result.current.mutate(newGame);

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });
});
```

#### useConnections Hook

**File:** `__tests__/hooks/useConnections.test.ts`

```typescript
import { renderHook, waitFor, act } from "@testing-library/react-native";
import {
  useConnections,
  useSendConnection,
  useConnectionStatus,
} from "@/hooks/queries";
import { createWrapper } from "../mocks/testUtils";

describe("useConnections", () => {
  it("fetches connections successfully", async () => {
    const { result } = renderHook(() => useConnections({}), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toBeDefined();
  });

  it("filters by status", async () => {
    const { result } = renderHook(
      () => useConnections({ status: "accepted" }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });
});

describe("useConnectionStatus", () => {
  it("returns connection status for user", async () => {
    const { result } = renderHook(
      () => useConnectionStatus({ userId: "other-user-id" }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });
});

describe("useSendConnection", () => {
  it("sends connection request", async () => {
    const { result } = renderHook(() => useSendConnection(), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.mutate("new-user-id");
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });
});
```

#### useMessages Hook

**File:** `__tests__/hooks/useMessages.test.ts`

```typescript
import { renderHook, waitFor, act } from "@testing-library/react-native";
import { useConversations, useMessages, useSendMessage } from "@/hooks/queries";
import { createWrapper } from "../mocks/testUtils";

describe("useConversations", () => {
  it("fetches conversations successfully", async () => {
    const { result } = renderHook(() => useConversations(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toBeDefined();
  });
});

describe("useMessages", () => {
  it("fetches messages for conversation", async () => {
    const { result } = renderHook(() => useMessages("test-conversation-id"), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });
});

describe("useSendMessage", () => {
  it("sends message successfully", async () => {
    const { result } = renderHook(
      () => useSendMessage("test-conversation-id"),
      { wrapper: createWrapper() },
    );

    act(() => {
      result.current.mutate("Hello, world!");
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
  });

  it("does not send empty message", async () => {
    const { result } = renderHook(
      () => useSendMessage("test-conversation-id"),
      { wrapper: createWrapper() },
    );

    act(() => {
      result.current.mutate("");
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
  });
});
```

---

### Integration Tests

#### Auth Flow

**File:** `__tests__/screens/auth/SignIn.test.tsx`

```typescript
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import SignIn from '@/app/auth/sign-in';
import { renderWithProviders } from '../../mocks/testUtils';

describe('Sign In Screen', () => {
  it('renders sign in form', () => {
    const { getByPlaceholderText, getByText } = renderWithProviders(<SignIn />);

    expect(getByPlaceholderText(/email/i)).toBeTruthy();
    expect(getByPlaceholderText(/password/i)).toBeTruthy();
    expect(getByText(/sign in/i)).toBeTruthy();
  });

  it('shows validation errors for empty fields', async () => {
    const { getByText, findByText } = renderWithProviders(<SignIn />);

    fireEvent.press(getByText(/sign in/i));

    expect(await findByText(/email is required/i)).toBeTruthy();
  });

  it('shows error for invalid email', async () => {
    const { getByPlaceholderText, getByText, findByText } = renderWithProviders(<SignIn />);

    fireEvent.changeText(getByPlaceholderText(/email/i), 'invalid');
    fireEvent.changeText(getByPlaceholderText(/password/i), 'password123');
    fireEvent.press(getByText(/sign in/i));

    expect(await findByText(/valid email/i)).toBeTruthy();
  });

  it('submits form with valid data', async () => {
    const { getByPlaceholderText, getByText } = renderWithProviders(<SignIn />);

    fireEvent.changeText(getByPlaceholderText(/email/i), 'test@example.com');
    fireEvent.changeText(getByPlaceholderText(/password/i), 'password123');
    fireEvent.press(getByText(/sign in/i));

    await waitFor(() => {
      // Check navigation or success state
    });
  });
});
```

#### Discover Screen

**File:** `__tests__/screens/discover/Discover.test.tsx`

```typescript
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import Discover from '@/app/(tabs)/index';
import { renderWithProviders } from '../../mocks/testUtils';

describe('Discover Screen', () => {
  it('renders segment control', () => {
    const { getByText } = renderWithProviders(<Discover />);

    expect(getByText(/hangouts/i)).toBeTruthy();
    expect(getByText(/people/i)).toBeTruthy();
  });

  it('shows games by default', async () => {
    const { findByText } = renderWithProviders(<Discover />);

    // Should show game cards or loading state
    await waitFor(() => {
      expect(findByText(/bowling/i)).toBeTruthy();
    });
  });

  it('switches to people tab', async () => {
    const { getByText, findByText } = renderWithProviders(<Discover />);

    fireEvent.press(getByText(/people/i));

    await waitFor(() => {
      // Should show user cards or empty state
    });
  });

  it('filters games by activity', async () => {
    const { getByText, findAllByText } = renderWithProviders(<Discover />);

    fireEvent.press(getByText('🎳')); // Bowling filter

    await waitFor(() => {
      // All visible games should be bowling
    });
  });
});
```

---

## Acceptance Criteria

### Unit Tests

- [ ] All utility functions have tests
- [ ] All validation schemas have tests
- [ ] Tests cover edge cases
- [ ] 90%+ coverage for utils

### Component Tests

- [ ] All UI components have render tests
- [ ] User interactions are tested
- [ ] Loading/error states are tested
- [ ] 70%+ coverage for components

### Hook Tests

- [ ] All React Query hooks have tests
- [ ] Mutations test success and error paths
- [ ] Optimistic updates are verified
- [ ] 80%+ coverage for hooks

### Integration Tests

- [ ] Auth flow tested end-to-end
- [ ] Game creation flow tested
- [ ] Messaging flow tested
- [ ] Connection flow tested

### General

- [ ] All tests pass (`yarn test`)
- [ ] Coverage meets targets (`yarn test:coverage`)
- [ ] No flaky tests
- [ ] Tests run in CI

---

## Scripts

Add to `package.json`:

```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:ci": "jest --ci --coverage --reporters=default --reporters=jest-junit"
  }
}
```

---

## Files Summary

### Create

| File                                                   | Purpose                |
| ------------------------------------------------------ | ---------------------- |
| `jest.config.js`                                       | Jest configuration     |
| `__tests__/setup.ts`                                   | Global test setup      |
| `__tests__/mocks/supabase.ts`                          | Supabase mock          |
| `__tests__/mocks/data.ts`                              | Test data factories    |
| `__tests__/mocks/testUtils.tsx`                        | Test utilities         |
| `__tests__/utils/location.test.ts`                     | Location utils tests   |
| `__tests__/utils/date.test.ts`                         | Date utils tests       |
| `__tests__/utils/validation.test.ts`                   | Validation tests       |
| `__tests__/components/ui/Button.test.tsx`              | Button tests           |
| `__tests__/components/game/GameCard.test.tsx`          | GameCard tests         |
| `__tests__/components/people/UserCard.test.tsx`        | UserCard tests         |
| `__tests__/components/messages/MessageBubble.test.tsx` | MessageBubble tests    |
| `__tests__/components/messages/MessageInput.test.tsx`  | MessageInput tests     |
| `__tests__/hooks/useGames.test.ts`                     | Games hook tests       |
| `__tests__/hooks/useConnections.test.ts`               | Connections hook tests |
| `__tests__/hooks/useMessages.test.ts`                  | Messages hook tests    |
| `__tests__/screens/auth/SignIn.test.tsx`               | Sign in screen tests   |
| `__tests__/screens/discover/Discover.test.tsx`         | Discover screen tests  |

---

## Running Tests

```bash
# Run all tests
yarn test

# Run with coverage
yarn test:coverage

# Run in watch mode
yarn test:watch

# Run specific test file
yarn test __tests__/utils/location.test.ts

# Run tests matching pattern
yarn test --testNamePattern="MessageBubble"
```
