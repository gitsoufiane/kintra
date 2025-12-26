# KINTRA MVP - Product Requirements Overview

## Vision

KINTRA is a social app that helps people find players in their area for activities. Users can create games, discover nearby games, and request to join.

## MVP Scope

### Features (in implementation order)

1. **Database & Foundation** - Supabase tables, types, constants
2. **User Profiles** - Basic profile with display name
3. **Game Creation** - Create activity games
4. **Game Discovery** - Browse and filter games by activity & location
5. **My Games** - View created and joined games
6. **Game Details & Join** - View game details, request to join, manage requests

### Supported Activities (MVP)

- Bowling
- Tennis
- Pickleball
- Billiards
- Chess
- Hiking

### Tech Stack

- **Framework**: Expo 54 + React Native 0.81
- **Routing**: Expo Router (file-based)
- **Styling**: NativeWind (Tailwind CSS)
- **Client State**: Zustand (auth session, UI state)
- **Server State**: TanStack React Query v5 (profiles, games, participants)
- **Backend**: Supabase (Auth + Database)
- **Location**: expo-location

## Deferred Features (Post-MVP)

- Profile avatars (photo upload)
- Preferred activities in profile
- Skill levels for games
- Game pricing
- Chat/messaging
- Push notifications
- Ratings/reviews
- Social features (friends, follow)

## Implementation Order

```
PRD 01 → 02 → 03 → 04 → 05 → 06
```

Each PRD can be implemented independently in sequence.

---

## App Flows

### 1. App Navigation Structure

```mermaid
flowchart TB
    subgraph Entry["🚀 App Entry"]
        A[App Launch] --> B{Authenticated?}
        B -->|No| Auth
        B -->|Yes| Tabs
    end

    subgraph Auth["🔐 Auth"]
        C[Sign In] <--> D[Sign Up]
        D -->|Success| C
        C -->|Success| Tabs
    end

    subgraph Tabs["📱 Tab Navigator"]
        direction LR
        T1["🏠 Discover"]
        T2["📅 My Hangouts"]
        T3["👤 Profile"]
    end

    subgraph Discover["🏠 Discover Tab"]
        D1[Hangouts Segment] --> D2[Filter by Activity]
        D1 --> D3[Filter by Distance]
        D1 --> D4[Tap Game Card]
        D5[People Segment] --> D6[Coming Soon]
    end

    subgraph MyHangouts["📅 My Hangouts Tab"]
        M1[My Activities] --> M1a[View Created Games]
        M1a --> M1b[Manage / Edit Game]
        M2[Sent Requests] --> M2a[View Pending]
        M2a --> M2b[Cancel Request]
        M3[Received Requests] --> M3a[View Requests]
        M3a --> M3b[Accept / Reject]
    end

    subgraph ProfileTab["👤 Profile Tab"]
        P1[View Profile] --> P2[Edit Profile]
        P1 --> P3[Sign Out]
    end

    subgraph GameDetails["📋 Game Details"]
        GD1{Your Role?}
        GD1 -->|Host| GD2[Edit Hangout]
        GD1 -->|Participant| GD3[Leave Hangout]
        GD1 -->|Guest| GD4[Join Hangout]
        GD1 -->|Pending| GD5[Request Pending]
    end

    subgraph CreateFlow["➕ Create Hangout"]
        CF1[Create Form] --> CF2[Pick Location]
        CF2 --> CF3[Submit]
    end

    T1 --> Discover
    T2 --> MyHangouts
    T3 --> ProfileTab

    D4 --> GameDetails
    M1a --> GameDetails

    D1 -.->|FAB| CreateFlow
    M1 -.->|FAB| CreateFlow
    CF3 --> GameDetails
```

### 2. Authentication Flow

```mermaid
flowchart TD
    A[User Opens App] --> B{Has Session?}
    B -->|Yes| C[Load Profile]
    B -->|No| D[Sign In Screen]

    D --> E{Action?}
    E -->|Sign In| F[Enter Email/Password]
    E -->|Sign Up| G[Sign Up Screen]

    F --> H{Valid?}
    H -->|Yes| I[Supabase Auth]
    H -->|No| J[Show Error]
    J --> F

    G --> K[Enter Details]
    K --> L{Valid?}
    L -->|Yes| M[Create Account]
    L -->|No| N[Show Error]
    N --> K

    I -->|Success| O[Create/Load Profile]
    I -->|Fail| J
    M -->|Success| Q[Show Verify Email Alert]
    M -->|Fail| N

    Q --> D
    O --> P[Navigate to Discover]
    C --> P
```

### 3. Game Creation Flow

```mermaid
sequenceDiagram
    actor User
    participant Form as Create Form
    participant Loc as Location Picker
    participant API as Supabase
    participant Nav as Navigation

    User->>Form: Open Create Hangout
    Form->>User: Show form fields
    User->>Form: Fill activity, title, date, players
    User->>Loc: Pick location
    Loc->>User: Return location data
    User->>Form: Submit

    Form->>Form: Validate inputs
    alt Validation Failed
        Form->>User: Show errors
    else Validation Passed
        Form->>API: Insert game record
        API-->>Form: Return game ID
        Form->>Nav: Navigate to game details
        Nav->>User: Show new hangout
    end
```

### 4. Game Discovery Flow

```mermaid
flowchart TD
    A[Discover Tab] --> B[Fetch Games]
    B --> C[Display Game Cards]

    C --> D{User Action?}
    D -->|Filter| E[Select Activity Type]
    E --> F[Fetch Filtered Games]
    F --> C

    D -->|View Details| G[Game Details Screen]
    G --> H{Is Creator?}

    H -->|Yes| I[Show Management Options]
    H -->|No| J{Already Joined?}

    J -->|No| K[Show Join Button]
    J -->|Pending| L[Show Pending Status]
    J -->|Accepted| M[Show Leave Button]
```

### 5. Join Request Flow

```mermaid
sequenceDiagram
    actor Player
    actor Creator
    participant Game as Game Details
    participant API as Supabase
    participant MyGames as My Hangouts

    Player->>Game: View game details
    Player->>Game: Tap "Request to Join"
    Game->>API: Create participant (pending)
    API-->>Game: Confirm created
    Game->>Player: Show "Request Pending"

    Creator->>MyGames: View created games
    MyGames->>Creator: Show pending requests badge
    Creator->>Game: View game with requests
    Game->>Creator: Show pending players list

    alt Accept Request
        Creator->>API: Update status = accepted
        API->>API: increment_players()
        API-->>Game: Confirm
        Game->>Creator: Update UI
    else Reject Request
        Creator->>API: Update status = rejected
        API-->>Game: Confirm
        Game->>Creator: Update UI
    end
```

### 6. Game Management Flow

```mermaid
flowchart TD
    subgraph Creator["Creator Actions"]
        A[My Hangouts - Created] --> B[View Game]
        B --> C{Action?}
        C -->|Edit| D[Edit Game Details]
        C -->|Manage Requests| E[View Pending List]
        C -->|Cancel| F[Cancel Game]

        E --> G{Decision?}
        G -->|Accept| H[Add Player]
        G -->|Reject| I[Reject Request]

        D --> J[Save Changes]
        F --> K[Update Status: Cancelled]
    end

    subgraph Participant["Participant Actions"]
        L[My Hangouts - Joined] --> M[View Game]
        M --> N{Status?}
        N -->|Pending| O[Wait for Response]
        N -->|Accepted| P[Leave Option]
        N -->|Rejected| Q[Remove from List]

        P --> R[Leave Game]
        R --> S[Decrement Players]
    end
```

### 7. Game Status State Diagram

```mermaid
stateDiagram-v2
    [*] --> open: Game Created

    open --> full: current_players = max_players
    full --> open: Player leaves

    open --> cancelled: Creator cancels
    full --> cancelled: Creator cancels

    open --> completed: Game date passed
    full --> completed: Game date passed

    cancelled --> [*]
    completed --> [*]

    state "Participant Status" as PS {
        [*] --> pending: Request sent
        pending --> accepted: Creator accepts
        pending --> rejected: Creator rejects
        accepted --> [*]: Player leaves
        rejected --> [*]
    }
```

### 8. Database Schema (ER Diagram)

```mermaid
erDiagram
    PROFILES {
        uuid id PK
        string display_name
        string avatar_url
        string bio
        string phone_number
        enum contact_preference
        array preferred_activities
        timestamp created_at
        timestamp updated_at
    }

    PROFILE_SKILL_LEVELS {
        uuid id PK
        uuid profile_id FK
        enum activity_type
        enum skill_level
        timestamp created_at
        timestamp updated_at
    }

    GAMES {
        uuid id PK
        uuid creator_id FK
        enum activity_type
        string title
        string description
        string location_name
        float location_lat
        float location_lng
        timestamp scheduled_at
        int max_players
        int current_players
        enum status
        timestamp created_at
        timestamp updated_at
    }

    GAME_PARTICIPANTS {
        uuid id PK
        uuid game_id FK
        uuid participant_id FK
        enum status
        timestamp created_at
    }

    PROFILES ||--o{ PROFILE_SKILL_LEVELS : "has"
    PROFILES ||--o{ GAMES : "creates"
    PROFILES ||--o{ GAME_PARTICIPANTS : "joins"
    GAMES ||--o{ GAME_PARTICIPANTS : "has"
```
