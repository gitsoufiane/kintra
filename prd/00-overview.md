# PRD 00: Overview & Architecture

## Vision

KINTRA is a mobile app that helps people find players for local activities. Users can create games/hangouts, discover nearby activities, and request to join others' games.

---

## MVP Scope

### Supported Activities

| Activity   | Emoji |
| ---------- | ----- |
| Bowling    | 🎳    |
| Tennis     | 🎾    |
| Pickleball | 🏓    |
| Billiards  | 🎱    |
| Chess      | ♟️    |
| Hiking     | 🥾    |

### Core Features

1. **Authentication** - Email/password sign in and sign up
2. **User Profiles** - Avatar, bio, preferred activities, skill levels
3. **Game Creation** - Create hangouts with activity, location, date, skill level
4. **Game Discovery** - Browse nearby games, filter by activity and distance
5. **My Hangouts** - Manage created games, sent/received requests
6. **Game Details** - View details, join/leave games, manage participants
7. **Push Notifications** - Alerts for accepted requests, cancellations

---

## Tech Stack

| Layer         | Technology                           |
| ------------- | ------------------------------------ |
| Framework     | Expo 54 + React Native 0.81          |
| Routing       | Expo Router (file-based)             |
| Styling       | NativeWind (Tailwind CSS)            |
| Client State  | Zustand                              |
| Server State  | TanStack React Query v5              |
| Backend       | Supabase (Auth + Database + Storage) |
| Location      | expo-location                        |
| Maps          | react-native-maps                    |
| Notifications | expo-notifications                   |

---

## Architecture

### Two-Layer State Management

```
┌─────────────────────────────────────────────────────────────┐
│                        React Components                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────────────┐    ┌─────────────────────────────┐ │
│  │   Client State      │    │      Server State           │ │
│  │   (Zustand)         │    │      (React Query)          │ │
│  │                     │    │                             │ │
│  │  • Auth session     │    │  • Profiles                 │ │
│  │  • User object      │    │  • Games                    │ │
│  │  • Location picker  │    │  • Participants             │ │
│  │  • UI state         │    │  • Skill levels             │ │
│  │                     │    │                             │ │
│  └─────────────────────┘    └─────────────────────────────┘ │
│                                      │                       │
├──────────────────────────────────────┼───────────────────────┤
│                                      ▼                       │
│                            ┌─────────────────┐               │
│                            │    Supabase     │               │
│                            │  (PostgreSQL)   │               │
│                            └─────────────────┘               │
└─────────────────────────────────────────────────────────────┘
```

### File Structure

```
app/
├── _layout.tsx              # Root layout with providers
├── (tabs)/
│   ├── _layout.tsx          # Tab navigator
│   ├── index.tsx            # Discover (Home)
│   ├── my-hangouts.tsx      # My Hangouts
│   └── profile.tsx          # Profile
├── auth/
│   ├── _layout.tsx          # Auth stack
│   ├── sign-in.tsx
│   └── sign-up.tsx
├── hangout/
│   ├── _layout.tsx          # Hangout stack
│   ├── create.tsx
│   ├── pick-location.tsx
│   └── [id]/
│       ├── _layout.tsx
│       ├── index.tsx        # Game details
│       └── edit.tsx
├── profile/
│   ├── _layout.tsx
│   └── edit.tsx
└── settings/
    └── _layout.tsx

components/
├── game/                    # Game-related components
├── hangout/                 # Hangout management components
├── profile/                 # Profile components
├── settings/                # Settings components
└── ui/                      # Base UI components

hooks/
└── queries/                 # React Query hooks
    ├── useProfile.ts
    ├── useGames.ts
    ├── useGameDetails.ts
    ├── useMyGames.ts
    └── useParticipants.ts

lib/
├── supabase.ts              # Supabase client
├── queryClient.ts           # React Query config
├── constants.ts             # App constants
├── location.ts              # Location utilities
├── date.ts                  # Date formatting
├── validation.ts            # Zod schemas
└── queries/
    ├── queryKeys.ts         # Query key factory
    └── api/                 # API functions
        ├── games.ts
        ├── profiles.ts
        ├── participants.ts
        └── pushTokens.ts

stores/
├── authStore.ts             # Auth state
└── locationPickerStore.ts   # Location picker state

types/
└── index.ts                 # TypeScript types
```

---

## Navigation Structure

```mermaid
flowchart TB
    subgraph Entry["App Entry"]
        A[App Launch] --> B{Authenticated?}
        B -->|No| Auth
        B -->|Yes| Tabs
    end

    subgraph Auth["Auth Stack"]
        C[Sign In] <--> D[Sign Up]
    end

    subgraph Tabs["Tab Navigator"]
        T1["Discover"]
        T2["My Hangouts"]
        T3["Profile"]
    end

    subgraph Discover["Discover"]
        D1[Browse Games] --> D2[Game Details]
        D1 --> D3[Activity Filter]
        D1 --> D4[Distance Filter]
    end

    subgraph MyHangouts["My Hangouts"]
        M1[My Activities]
        M2[Sent Requests]
        M3[Received Requests]
    end

    subgraph Profile["Profile"]
        P1[View Profile] --> P2[Edit Profile]
        P1 --> P3[Sign Out]
    end

    Auth --> Tabs
    T1 --> Discover
    T2 --> MyHangouts
    T3 --> Profile
```

---

## Data Flow

### Game Discovery Flow

```
User Location → useGames(lat, lng, filters) → fetchGames()
    → Supabase SELECT games WHERE status='open'
    → Calculate distance (Haversine)
    → Filter by maxDistance
    → Sort by distance
    → Display GameCards
```

### Join Request Flow

```
User taps "Join" → useJoinGame.mutate()
    → INSERT game_participants (status='pending')
    → Optimistic: Show "Request Pending"

Host accepts → useAcceptRequest.mutate()
    → UPDATE status='accepted'
    → RPC increment_players()
    → Send push notification
```

---

## React Query Configuration

```typescript
defaultOptions: {
  queries: {
    staleTime: 30 * 1000,        // Fresh for 30s
    gcTime: 5 * 60 * 1000,       // Cache 5 min
    retry: 2,                     // Retry twice
    refetchOnWindowFocus: false,  // Mobile-specific
    refetchOnReconnect: true,
  },
  mutations: {
    retry: 1,
  }
}
```

---

## Query Keys Pattern

Hierarchical arrays for granular cache invalidation:

```typescript
queryKeys = {
  games: {
    all: ["games"],
    lists: () => [...queryKeys.games.all, "list"],
    list: (filters) => [...queryKeys.games.lists(), filters],
    detail: (id) => [...queryKeys.games.all, "detail", id],
  },
  profiles: {
    all: ["profiles"],
    current: () => [...queryKeys.profiles.all, "current"],
    detail: (id) => [...queryKeys.profiles.all, id],
  },
  // ...
};
```

---

## Environment Variables

```
EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=eyJhbGc...
```

---

## Implementation Order

```
PRD 01 (Database)
    → PRD 02 (Auth)
    → PRD 03 (Profiles)
    → PRD 04 (Game Creation)
    → PRD 05 (Discovery)
    → PRD 06 (My Hangouts)
    → PRD 07 (Game Details)
    → PRD 08 (Notifications)
    → PRD 09 (Settings)
    → PRD 10 (People Discovery - Future)
```

---

## Future Roadmap

- **People Discovery** - Browse users by activity/location
- **Chat/Messaging** - In-app communication
- **Ratings & Reviews** - Post-game feedback
- **Social Features** - Friends, follow, activity feed
- **Game Pricing** - Paid activities support
- **Recurring Games** - Weekly/monthly hangouts
