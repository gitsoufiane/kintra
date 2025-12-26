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
