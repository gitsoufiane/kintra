# KINTRA MVP - Product Requirements Overview

## Vision
KINTRA is a social app that helps people find players in their area for sports activities. Users can create games, discover nearby games, and request to join.

## MVP Scope

### Features (in implementation order)
1. **Database & Foundation** - Supabase tables, types, constants
2. **User Profiles** - Basic profile with name, avatar, preferred sports
3. **Game Creation** - Create sports games/activities
4. **Game Discovery** - Browse and filter games by sport & location
5. **My Games** - View created and joined games
6. **Game Details & Join** - View game details, request to join, manage requests

### Supported Sports (MVP)
- Football
- Basketball
- Volleyball
- Tennis
- Padel

### Tech Stack
- **Framework**: Expo 54 + React Native 0.81
- **Routing**: Expo Router (file-based)
- **Styling**: NativeWind (Tailwind CSS)
- **State**: Zustand
- **Backend**: Supabase (Auth + Database)
- **Location**: expo-location

## Deferred Features (Post-MVP)
- Chat/messaging
- Matching mode (dating-style discovery)
- Push notifications
- Custom activity types
- Ratings/reviews
- Payment integration
- Social features (friends, follow)

## Implementation Order
```
PRD 01 → 02 → 03 → 04 → 05 → 06
```

Each PRD can be implemented independently in sequence.
