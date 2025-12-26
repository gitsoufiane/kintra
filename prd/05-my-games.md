# PRD 05: My Hangouts

## Overview

Allow users to view and manage hangouts they've created and track their join requests.

## Prerequisites

- PRD 01 completed (database, types)
- PRD 03 completed (game creation, hooks)

## Optional Prerequisite

- PRD 04 (Game Discovery) - Required for Sent Requests tab to be functional

---

## Recommendations

### Implementation Order

1. **My Activities tab first** - Core feature, allows viewing created hangouts
2. **Received Requests tab second** - Allows managing incoming join requests
3. **Sent Requests tab last** - Will be empty until Discovery is implemented

### Technical Recommendations

- Reuse existing `SegmentedControl` component from Discover screen
- Leverage existing hooks: `useMyCreatedGames`, `useAcceptRequest`, `useRejectRequest`
- Create new `useReceivedRequests` hook for incoming requests
- Use optimistic updates for Accept/Reject (already implemented in `useParticipants.ts`)
- Add empty state with CTA to create first hangout

### UX Recommendations

- Show pending request count as badge on "Received" tab
- Inline Accept/Reject buttons for quick actions
- Pull-to-refresh on all tabs
- Show placeholder message on Sent tab until Discovery is ready

---

## User Stories

1. **As a user**, I want to see hangouts I've created so I can manage them
2. **As a user**, I want to see join requests I've sent so I can track their status
3. **As a user**, I want to see join requests I've received so I can accept or reject them
4. **As a user**, I want to edit my created hangouts if details change
5. **As a user**, I want to cancel my created hangouts if needed
6. **As a user**, I want to accept or reject requests directly from the list

---

## Deliverables

### 1. My Hangouts Screen

**File: `/app/(tabs)/my-hangouts.tsx`**

**Layout:**

```
+--------------------------------------+
|  My Hangouts                         |
+--------------------------------------+
| [My Activities] [Sent] [Received]    |  <- SegmentedControl (3 tabs)
+--------------------------------------+
|                                      |
|  MY ACTIVITIES TAB:                  |
|  +--------------------------------+  |
|  | Bowling Night                  |  |
|  | Dec 28 - 14:00                 |  |
|  | 3/4 players - 2 pending        |  |
|  | [Edit] [Cancel]                |  |
|  +--------------------------------+  |
|                                      |
|  SENT REQUESTS TAB:                  |
|  +--------------------------------+  |
|  | Tennis Match                   |  |
|  | Dec 29 - 10:00                 |  |
|  | Status: Accepted               |  |
|  +--------------------------------+  |
|  +--------------------------------+  |
|  | Chess Club                     |  |
|  | Dec 30 - 16:00                 |  |
|  | Status: Pending                |  |
|  | [Cancel Request]               |  |
|  +--------------------------------+  |
|                                      |
|  RECEIVED REQUESTS TAB:              |
|  +--------------------------------+  |
|  | John wants to join             |  |
|  | Bowling Night                  |  |
|  | [Accept] [Reject]  [View ->]   |  |
|  +--------------------------------+  |
|  +--------------------------------+  |
|  | Sarah wants to join            |  |
|  | Movie Night                    |  |
|  | [Accept] [Reject]  [View ->]   |  |
|  +--------------------------------+  |
|                                      |
|  Empty State:                        |
|  "You haven't created any           |
|   hangouts yet."                    |
|   [Create Your First Hangout]       |
+--------------------------------------+
|                              [+]     |  <- FAB
+--------------------------------------+
```

**Features:**

- SegmentedControl with 3 tabs: My Activities / Sent / Received
- My Activities: List of user's hangouts with edit/cancel actions
- Sent Requests: Join requests user sent with status indicators
- Received Requests: Incoming requests with inline Accept/Reject + navigate to details
- Pull to refresh
- Empty states for each tab
- FAB for creating new hangout

---

### 2. My Activities Tab

**Using `useMyCreatedGames` hook:**

```typescript
const { data: myHangouts, isLoading, refetch } = useMyCreatedGames();
```

**Card Display (MyActivityCard):**

- Activity icon + title
- Date and time
- Player count (current/max)
- Pending requests count (badge)
- Status indicator (open/full/cancelled)
- Edit and Cancel buttons

**Actions:**

- **Edit**: Navigate to `/hangout/[id]/edit`
- **Cancel**: Confirm dialog, then update status to 'cancelled'

---

### 3. Sent Requests Tab

**Note:** This tab will be functional after PRD 04 (Game Discovery) is implemented. For now, show placeholder state.

**Placeholder State:**

```
+--------------------------------+
|                                |
|     No sent requests yet       |
|                                |
|  Once Game Discovery is live,  |
|  you'll see your join requests |
|  here.                         |
|                                |
+--------------------------------+
```

**Future Implementation (after PRD 04):**

Using `useJoinedGames` hook:

```typescript
const { data: sentRequests, isLoading, refetch } = useJoinedGames();
```

**Card Display (SentRequestCard):**

- Hangout info (activity, title, date)
- Creator info (avatar, name)
- Request status with visual indicator:
  - Pending (yellow/orange icon)
  - Accepted (green checkmark)
  - Rejected (red X)
- Cancel button (only for pending requests)

**Actions:**

- **Cancel Request**: Uses `useLeaveGame` hook
- **Tap card**: Navigate to hangout details

---

### 4. Received Requests Tab

**New hook needed: `useReceivedRequests`**

```typescript
// Fetches all pending requests for hangouts the user created
const { data: receivedRequests, isLoading, refetch } = useReceivedRequests();
```

**Card Display (ReceivedRequestCard):**

- Requester info (avatar, name)
- Hangout they want to join
- Request date
- Inline action buttons: [Accept] [Reject]
- Navigate arrow to view hangout details

**Actions:**

- **Accept**: Uses `useAcceptRequest` hook (optimistic update)
- **Reject**: Uses `useRejectRequest` hook (optimistic update)
- **View Details**: Navigate to `/hangout/[id]`

---

### 5. Status Indicators

| Status   | Icon       | Color         |
| -------- | ---------- | ------------- |
| Pending  | Clock icon | Yellow/Orange |
| Accepted | Checkmark  | Green         |
| Rejected | X icon     | Red/Gray      |

---

### 6. Edit Hangout Screen

**File: `/app/hangout/[id]/edit.tsx`**

Same form as Create Hangout but:

- Pre-populated with existing values
- Title: "Edit Hangout"
- Submit button: "Save Changes"
- Uses `useUpdateGame` mutation

---

### 7. Cancel Hangout (React Query Mutation)

```typescript
const { mutate: cancelGame } = useCancelGame(gameId);

const handleCancel = () => {
  Alert.alert(
    "Cancel Hangout",
    "Are you sure? All participants will be notified.",
    [
      { text: "No", style: "cancel" },
      {
        text: "Yes, Cancel",
        style: "destructive",
        onPress: () => cancelGame(),
      },
    ],
  );
};
```

---

## Files to Create

| File                                          | Purpose                     | Priority          |
| --------------------------------------------- | --------------------------- | ----------------- |
| `/components/hangout/MyActivityCard.tsx`      | Card for created hangouts   | P0                |
| `/components/hangout/ReceivedRequestCard.tsx` | Card for received requests  | P0                |
| `/app/hangout/[id]/edit.tsx`                  | Edit hangout form           | P1                |
| `/components/hangout/SentRequestCard.tsx`     | Card for sent join requests | P2 (after PRD 04) |

## Files to Modify

| File                           | Changes                             |
| ------------------------------ | ----------------------------------- |
| `/app/(tabs)/my-hangouts.tsx`  | Add SegmentedControl, 3 tab content |
| `/hooks/queries/useMyGames.ts` | Add `useReceivedRequests` hook      |
| `/lib/queries/api/games.ts`    | Add `fetchReceivedRequests` API     |
| `/lib/queries/queryKeys.ts`    | Add received requests query key     |

## Hooks Already Available

| Hook                | Purpose                            |
| ------------------- | ---------------------------------- |
| `useMyCreatedGames` | Fetch hangouts I created           |
| `useJoinedGames`    | Fetch hangouts I requested to join |
| `useAcceptRequest`  | Accept a join request              |
| `useRejectRequest`  | Reject a join request              |
| `useLeaveGame`      | Cancel my join request             |
| `useCancelGame`     | Cancel my hangout                  |

---

## Acceptance Criteria

- [ ] My Hangouts screen has 3-tab SegmentedControl
- [ ] My Activities tab shows user's created hangouts
- [ ] Sent Requests tab shows placeholder (until PRD 04)
- [ ] Received Requests tab shows incoming requests
- [ ] Accept/Reject buttons work inline with optimistic updates
- [ ] Tapping received request navigates to hangout details
- [ ] Edit navigates to pre-filled form
- [ ] Cancel hangout shows confirmation dialog
- [ ] Cancel join request removes participation
- [ ] Pull to refresh works on all tabs
- [ ] Empty states display correctly for each tab
- [ ] FAB creates new hangout
