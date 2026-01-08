# PRD 00: Overview & Architecture

## Vision

KINTRA is a mobile app that helps people find players for local activities. Users can create games/hangouts, discover nearby activities, connect with other players, and communicate with their connections and game participants.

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
2. **User Profiles** - Avatar, bio, preferred activities, skill levels, location
3. **Game Creation** - Create hangouts with activity, location, date, skill level
4. **Game Discovery** - Browse nearby games, filter by activity and distance
5. **People Discovery** - Browse nearby users, filter by activity and skill level
6. **Connections** - Send/accept connection requests, manage connections
7. **Messaging** - Direct messages with connections, game group chats
8. **My Hangouts** - Manage created games, sent/received requests
9. **Game Details** - View details, join/leave games, manage participants
10. **Push Notifications** - Alerts for requests, messages, game updates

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
│  │                     │    │  • Connections              │ │
│  │                     │    │  • Conversations            │ │
│  │                     │    │  • Messages                 │ │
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

### Database Schema Overview

```mermaid
erDiagram
    profiles ||--o{ games : creates
    profiles ||--o{ game_participants : joins
    profiles ||--o{ profile_skill_levels : has
    profiles ||--o{ connections : sends
    profiles ||--o{ connections : receives
    profiles ||--o{ conversation_participants : participates
    profiles ||--o{ messages : sends
    profiles ||--o{ push_tokens : owns

    games ||--o{ game_participants : contains
    games ||--o| conversations : has_chat

    conversations ||--o{ conversation_participants : includes
    conversations ||--o{ messages : contains

    profiles {
        uuid id PK
        text display_name
        text avatar_url
        text bio
        text[] preferred_activities
        float lat
        float lng
        text city
        text state
        text visibility
    }

    games {
        uuid id PK
        uuid creator_id FK
        text activity_type
        text title
        text description
        text location_name
        float location_lat
        float location_lng
        timestamp scheduled_at
        int max_players
        int current_players
        text skill_level
        text status
    }

    connections {
        uuid id PK
        uuid requester_id FK
        uuid receiver_id FK
        text status
    }

    conversations {
        uuid id PK
        text type
        uuid game_id FK
    }

    messages {
        uuid id PK
        uuid conversation_id FK
        uuid sender_id FK
        text content
    }
```

### File Structure

```
app/
├── _layout.tsx              # Root layout with providers
├── (tabs)/
│   ├── _layout.tsx          # Tab navigator
│   ├── index.tsx            # Discover (Hangouts + People)
│   ├── messages.tsx         # Messages list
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
│   ├── edit.tsx             # Edit own profile
│   └── [id].tsx             # View other user's profile
├── messages/
│   ├── _layout.tsx          # Messages stack
│   └── [id].tsx             # Conversation thread
└── settings/
    ├── _layout.tsx
    ├── index.tsx
    ├── privacy.tsx
    └── terms.tsx

components/
├── game/                    # Game-related components
├── hangout/                 # Hangout management components
├── people/                  # People discovery components
├── messages/                # Messaging components
├── profile/                 # Profile components
├── settings/                # Settings components
└── ui/                      # Base UI components

hooks/
└── queries/                 # React Query hooks
    ├── useProfile.ts
    ├── useGames.ts
    ├── useGameDetails.ts
    ├── useMyGames.ts
    ├── useParticipants.ts
    ├── usePeople.ts
    ├── useConnections.ts
    └── useMessages.ts

lib/
├── supabase.ts              # Supabase client
├── queryClient.ts           # React Query config
├── constants.ts             # App constants
├── location.ts              # Location utilities
├── date.ts                  # Date formatting
├── validation.ts            # Zod schemas
├── notifications.ts         # Push notification utilities
└── queries/
    ├── queryKeys.ts         # Query key factory
    └── api/                 # API functions
        ├── games.ts
        ├── profiles.ts
        ├── participants.ts
        ├── people.ts
        ├── connections.ts
        ├── messages.ts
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
        T2["Messages"]
        T3["My Hangouts"]
        T4["Profile"]
    end

    subgraph Discover["Discover"]
        direction TB
        D0[Segment Control]
        D0 --> D1[Hangouts Tab]
        D0 --> D5[People Tab]
        D1 --> D2[Game Details]
        D1 --> D3[Activity Filter]
        D1 --> D4[Distance Filter]
        D5 --> D6[User Card]
        D6 --> D7[View Profile]
        D6 --> D8[Connect]
    end

    subgraph Messages["Messages"]
        MSG1[Conversation List]
        MSG1 --> MSG2[Chat Thread]
    end

    subgraph MyHangouts["My Hangouts"]
        M1[My Activities]
        M2[Sent Requests]
        M3[Received Requests]
    end

    subgraph Profile["Profile"]
        P1[View Profile] --> P2[Edit Profile]
        P1 --> P3[Settings]
        P3 --> P4[Sign Out]
    end

    Auth --> Tabs
    T1 --> Discover
    T2 --> Messages
    T3 --> MyHangouts
    T4 --> Profile
```

---

## User Journey Map

```mermaid
flowchart TB
    START([App Launch]) --> AUTH{Authenticated?}
    AUTH -->|No| SIGNIN[Sign In / Sign Up]
    SIGNIN --> AUTH
    AUTH -->|Yes| HOME

    subgraph HOME[Main Experience]
        direction TB
        DISCOVER[Discover Games & People]
        MESSAGES[Chat with Connections]
        HANGOUTS[Manage My Games]
        PROFILE[View/Edit Profile]
    end

    subgraph GAME_FLOW[Game Flow]
        DISCOVER --> BROWSE_GAMES[Browse Nearby Games]
        BROWSE_GAMES --> VIEW_GAME[View Game Details]
        VIEW_GAME --> JOIN[Request to Join]
        JOIN --> PENDING[Wait for Acceptance]
        PENDING --> ACCEPTED[Join Game Chat]
        ACCEPTED --> PLAY[Play Activity!]
    end

    subgraph PEOPLE_FLOW[People Flow]
        DISCOVER --> BROWSE_PEOPLE[Browse Nearby People]
        BROWSE_PEOPLE --> VIEW_USER[View User Profile]
        VIEW_USER --> CONNECT[Send Connection Request]
        CONNECT --> CONNECTED[Connection Accepted]
        CONNECTED --> MESSAGE[Start Conversation]
    end

    subgraph HOST_FLOW[Host Flow]
        HANGOUTS --> CREATE[Create Hangout]
        CREATE --> WAIT_REQUESTS[Wait for Join Requests]
        WAIT_REQUESTS --> ACCEPT[Accept Players]
        ACCEPT --> GAME_CHAT[Game Group Chat]
        GAME_CHAT --> HOST_PLAY[Play Activity!]
    end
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
    → Push notification to host: "New join request!"

Host accepts → useAcceptRequest.mutate()
    → UPDATE status='accepted'
    → RPC increment_players()
    → Add to game conversation
    → Push notification: "You're in!"
```

### Connection Flow

```
User A taps "Connect" → useSendConnection.mutate()
    → INSERT connections (status='pending')
    → Push notification to User B: "Connection request"

User B accepts → useRespondToConnection.mutate()
    → UPDATE status='accepted'
    → Push notification to User A: "Connected!"
    → Can now start direct message
```

### Messaging Flow

```
Connected users → Start conversation
    → CREATE conversation (type='direct')
    → INSERT conversation_participants
    → INSERT messages
    → Push notification: "New message"

Game participants → Game chat auto-created
    → Conversation (type='game', game_id=X)
    → All accepted participants added
    → Group messaging enabled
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
  people: {
    all: ["people"],
    list: (filters) => [...queryKeys.people.all, "list", filters],
  },
  connections: {
    all: ["connections"],
    list: () => [...queryKeys.connections.all, "list"],
    status: (userId) => [...queryKeys.connections.all, "status", userId],
  },
  conversations: {
    all: ["conversations"],
    list: () => [...queryKeys.conversations.all, "list"],
    detail: (id) => [...queryKeys.conversations.all, id],
    messages: (id) => [...queryKeys.conversations.detail(id), "messages"],
  },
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
    → PRD 10 (People Discovery)
    → PRD 11 (Messaging)
```

---

## Future Roadmap

- **Ratings & Reviews** - Post-game feedback
- **Social Features** - Activity feed, followers
- **Game Pricing** - Paid activities support
- **Recurring Games** - Weekly/monthly hangouts
- **Image Messages** - Photo sharing in chat
- **Voice Messages** - Audio messages
- **Event Discovery** - Public events and tournaments
