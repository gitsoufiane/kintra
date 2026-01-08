# PRD 10: People Discovery

## Overview

Discover and connect with people who share your activity interests. Browse users by preferred activities, skill levels, and location to find potential playing partners.

**Status:** Implemented

---

## Prerequisites

- PRD 01-09 completed
- Existing user base with populated profiles
- Location services enabled

---

## User Stories

1. **As a user**, I want to browse people near me with similar interests
2. **As a user**, I want to filter people by activity type
3. **As a user**, I want to filter people by skill level
4. **As a user**, I want to filter people by distance
5. **As a user**, I want to view another user's profile
6. **As a user**, I want to connect with potential playing partners
7. **As a user**, I want to manage my connections

---

## Current State

### Placeholder in Discover Screen

**File:** `/app/(tabs)/index.tsx`

```typescript
const DISCOVER_SEGMENTS = [
  { label: "Hangouts", value: "hangouts" },
  { label: "People", value: "people", disabled: true },
];

// People Tab Content (Coming Soon)
const renderPeopleContent = () => (
  <View className="flex-1 items-center justify-center">
    <Text variant="h3" className="text-muted-foreground">
      Coming Soon
    </Text>
    <Text variant="muted" className="mt-2 text-center">
      Discover people to share activities with
    </Text>
  </View>
);
```

---

## Proposed Design

### People Tab Screen

**File:** `/app/(tabs)/index.tsx` (extend existing)

**Layout:**

```
┌─────────────────────────────┐
│  Discover                    │
├─────────────────────────────┤
│  [Hangouts] [People]         │ ← People now active
├─────────────────────────────┤
│  [All] [🎳] [🎾] [🏓] [🎱]..│ ← Activity filter
├─────────────────────────────┤
│  Skill Level                 │
│  [All] [Beginner] [Int.] [Adv.]│
├─────────────────────────────┤
│  Distance: 10 km             │
│  ▓▓▓▓▓▓▓▓▓░░░░░  0    10+ km│
├─────────────────────────────┤
│  ┌─────────────────────────┐│
│  │ [Avatar]                 ││
│  │ Sarah Johnson            ││
│  │ 🎳 Intermediate          ││
│  │ 📍 2.3 km away           ││
│  │       [View Profile]     ││
│  └─────────────────────────┘│
│  ┌─────────────────────────┐│
│  │ [Avatar]                 ││
│  │ Mike Thompson            ││
│  │ 🎾 Advanced              ││
│  │ 📍 4.1 km away           ││
│  │       [View Profile]     ││
│  └─────────────────────────┘│
└─────────────────────────────┘
```

---

## Components

### UserCard

**File:** `/components/people/UserCard.tsx`

```typescript
interface UserCardProps {
  user: UserWithDistance;
  onPress: () => void;
  onConnect?: () => void;
}
```

**Display:**

- Avatar with initials fallback
- Display name
- Primary activity with skill level
- Distance from user
- View Profile button

### UserFilter

**File:** `/components/people/UserFilter.tsx`

Combined filter for activity type and skill level.

### ConnectButton

**File:** `/components/people/ConnectButton.tsx`

Button to send connection request to user.

**States:**

| State            | Display     | Action         |
| ---------------- | ----------- | -------------- |
| Not connected    | "Connect"   | Send request   |
| Request sent     | "Pending"   | Cancel request |
| Connected        | "Connected" | View profile   |
| Received request | "Accept"    | Accept/Decline |

---

## Database Changes

### New Table: connections

```sql
CREATE TABLE connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'blocked')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(requester_id, receiver_id)
);

-- Index for efficient lookups
CREATE INDEX idx_connections_users ON connections(requester_id, receiver_id);
CREATE INDEX idx_connections_status ON connections(status);
```

### RLS Policies

```sql
-- Users can see their own connections
CREATE POLICY "Users can see their connections"
ON connections FOR SELECT
USING (
  auth.uid() = requester_id OR
  auth.uid() = receiver_id
);

-- Users can create connection requests
CREATE POLICY "Users can send connection requests"
ON connections FOR INSERT
WITH CHECK (auth.uid() = requester_id);

-- Users can update received requests (accept/reject)
CREATE POLICY "Users can respond to requests"
ON connections FOR UPDATE
USING (auth.uid() = receiver_id);

-- Users can delete their own requests
CREATE POLICY "Users can cancel requests"
ON connections FOR DELETE
USING (auth.uid() = requester_id);
```

### Types

```typescript
type ConnectionStatus = "pending" | "accepted" | "rejected" | "blocked";

interface Connection {
  id: string;
  requester_id: string;
  receiver_id: string;
  status: ConnectionStatus;
  created_at: string;
  updated_at: string;
}

interface UserWithDistance extends Profile {
  distance: number;
  connection_status?: ConnectionStatus | null;
}
```

---

## Data Layer

### Hooks

**File:** `/hooks/queries/usePeople.ts`

| Hook                       | Purpose                         |
| -------------------------- | ------------------------------- |
| `usePeopleNearby(options)` | Fetch nearby users with filters |
| `useUserProfile(userId)`   | Fetch another user's profile    |
| `useConnections()`         | Fetch user's connections        |
| `useSendConnection()`      | Send connection request         |
| `useRespondToConnection()` | Accept/reject request           |
| `useCancelConnection()`    | Cancel sent request             |
| `useBlockUser()`           | Block a user                    |

### API Functions

**File:** `/lib/queries/api/people.ts`

```typescript
interface FetchPeopleParams {
  userLat: number;
  userLng: number;
  activityType?: ActivityType;
  skillLevel?: SkillLevel;
  maxDistance: number;
}

async function fetchPeopleNearby(
  params: FetchPeopleParams,
): Promise<UserWithDistance[]>;
async function sendConnectionRequest(receiverId: string): Promise<Connection>;
async function respondToConnection(
  connectionId: string,
  accept: boolean,
): Promise<Connection>;
async function cancelConnection(connectionId: string): Promise<void>;
async function blockUser(userId: string): Promise<void>;
```

---

## People Discovery Query

```typescript
async function fetchPeopleNearby({
  userLat,
  userLng,
  activityType,
  skillLevel,
  maxDistance,
}: FetchPeopleParams): Promise<UserWithDistance[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Fetch profiles with preferred activities
  let query = supabase
    .from("profiles")
    .select(
      `
      *,
      skill_levels:profile_skill_levels(activity_type, skill_level)
    `,
    )
    .neq("id", user.id) // Exclude self
    .not("preferred_activities", "is", null);

  // Filter by activity
  if (activityType) {
    query = query.contains("preferred_activities", [activityType]);
  }

  const { data: profiles, error } = await query;
  if (error) throw error;

  // Calculate distance and filter
  const usersWithDistance = profiles
    .map((profile) => ({
      ...profile,
      distance: getDistanceKm(userLat, userLng, profile.lat, profile.lng),
    }))
    .filter((user) => user.distance <= maxDistance)
    .sort((a, b) => a.distance - b.distance);

  // Filter by skill level if specified
  if (skillLevel && activityType) {
    return usersWithDistance.filter((user) =>
      user.skill_levels?.some(
        (sl) =>
          sl.activity_type === activityType && sl.skill_level === skillLevel,
      ),
    );
  }

  return usersWithDistance;
}
```

---

## Profile Location

To enable people discovery, profiles need location coordinates:

### Profile Schema Update

```sql
ALTER TABLE profiles
ADD COLUMN lat DOUBLE PRECISION,
ADD COLUMN lng DOUBLE PRECISION;
```

### Location Update

Prompt user to share location from profile edit screen.

---

## Privacy Considerations

### Profile Visibility

Add visibility setting to profiles:

```sql
ALTER TABLE profiles
ADD COLUMN visibility TEXT DEFAULT 'public'
CHECK (visibility IN ('public', 'connections', 'private'));
```

| Visibility  | Who Can See                    |
| ----------- | ------------------------------ |
| public      | Everyone in People Discovery   |
| connections | Only connected users           |
| private     | No one (hidden from discovery) |

### Location Precision

For privacy, show approximate distance only:

- "< 1 km" for very close
- "~2 km" for 1.5-2.5 km
- "~5 km" for 4-6 km
- "10+ km" for far

---

## Files Summary

### Create

| File                                      | Purpose                     |
| ----------------------------------------- | --------------------------- |
| `/components/people/UserCard.tsx`         | User card component         |
| `/components/people/UserFilter.tsx`       | Activity + skill filter     |
| `/components/people/ConnectButton.tsx`    | Connection action button    |
| `/components/people/EmptyPeopleState.tsx` | No users found              |
| `/components/people/index.ts`             | Component exports           |
| `/hooks/queries/usePeople.ts`             | People discovery hooks      |
| `/hooks/queries/useConnections.ts`        | Connection management hooks |
| `/lib/queries/api/people.ts`              | People API functions        |
| `/lib/queries/api/connections.ts`         | Connection API functions    |
| `/app/profile/[id].tsx`                   | View other user's profile   |

### Modify

| File                        | Changes                        |
| --------------------------- | ------------------------------ |
| `/app/(tabs)/index.tsx`     | Add People tab content         |
| `/lib/queries/queryKeys.ts` | Add people and connection keys |
| `/types/index.ts`           | Add Connection type            |

### Database Migrations

| Migration                    | Purpose                  |
| ---------------------------- | ------------------------ |
| `add_connections_table.sql`  | Create connections table |
| `add_profile_location.sql`   | Add lat/lng to profiles  |
| `add_profile_visibility.sql` | Add visibility setting   |

---

## Implementation Phases

### Phase 1: Basic Discovery

- [ ] Add lat/lng to profiles
- [ ] Fetch people nearby
- [ ] UserCard component
- [ ] Activity/skill filters
- [ ] Distance calculation
- [ ] View profile screen

### Phase 2: Connections

- [ ] Connections table
- [ ] Send connection request
- [ ] Accept/reject flow
- [ ] Connections list screen
- [ ] Connection status on cards

### Phase 3: Privacy & Polish

- [ ] Profile visibility setting
- [ ] Block user functionality
- [ ] Approximate distances
- [ ] Push notifications for connections
- [ ] Empty states

---

## Block User Flow

### How to Block a User

1. Navigate to user's profile (`/profile/[id]`)
2. Tap "..." menu or block button
3. Confirm block action
4. User is blocked and hidden from discovery

### What Happens When You Block Someone

- They are immediately hidden from your People discovery
- Any existing connection is removed
- Their connection request is automatically rejected
- You won't see their games in discovery
- They won't see you in their People discovery
- Existing game participations are not affected

### Unblocking

- Go to Settings → Blocked Users
- Tap "Unblock" next to user
- User will reappear in discovery (if visibility allows)

---

## Report User (Future)

For safety, users should be able to report inappropriate behavior.

**Planned Flow:**

1. Tap "Report" from profile or long-press menu
2. Select reason (harassment, spam, inappropriate content, other)
3. Optional: add description
4. Submit report

**Backend Handling:**

- Store reports in `user_reports` table
- Admin dashboard for review
- Multiple reports may trigger automatic hiding

---

## Acceptance Criteria

- [x] People tab shows nearby users
- [x] Activity filter works
- [x] Skill level filter works
- [x] Distance filter works
- [x] Users sorted by distance
- [x] User cards show relevant info
- [x] Tap card opens profile
- [x] Can send connection request
- [x] Can accept/reject requests
- [x] Can view connections list
- [x] Privacy settings work (visibility)
- [x] Blocked users hidden from discovery
- [x] Approximate distances for privacy
- [x] No TypeScript errors
