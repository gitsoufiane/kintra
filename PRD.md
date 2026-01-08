# KINTRA MVP - Complete Task Checklist

## Success Criteria (MUST pass before marking any task complete)

```
SUCCESS = yarn lint passes AND yarn tsc --noEmit passes AND git commit succeeds
```

If ANY of these fail, fix the errors BEFORE moving to the next task.

## Instructions for Ralph Loop

1. Read this file and progress.txt
2. Pick ONE unchecked task (highest priority first)
3. Implement it completely
4. **VERIFY**: Run `yarn lint && yarn tsc --noEmit`
5. If errors: FIX THEM before proceeding
6. Update progress.txt with: task name, files changed, what you did
7. Git commit with descriptive message
8. If ALL tasks below are checked `[x]`, output `<promise>COMPLETE</promise>`

**CRITICAL: Each commit MUST pass lint and types. Broken code compounds problems.**

---

## PRD Reference

| PRD | Document                         | Status          |
| --- | -------------------------------- | --------------- |
| 01  | `/prd/01-database-foundation.md` | Implemented     |
| 02  | `/prd/02-authentication.md`      | Implemented     |
| 03  | `/prd/03-user-profiles.md`       | Implemented     |
| 04  | `/prd/04-game-creation.md`       | Implemented     |
| 05  | `/prd/05-game-discovery.md`      | Implemented     |
| 06  | `/prd/06-my-hangouts.md`         | Implemented     |
| 07  | `/prd/07-game-details.md`        | Implemented     |
| 08  | `/prd/08-push-notifications.md`  | Partial         |
| 09  | `/prd/09-settings-account.md`    | Implemented     |
| 10  | `/prd/10-people-discovery.md`    | Implemented     |
| 11  | `/prd/11-messaging.md`           | **Not Started** |

---

## Tasks (Priority Order)

### P0: Foundation Verification

- [x] **VER-001**: Run `yarn tsc --noEmit` and fix ALL TypeScript errors
  - Acceptance: Zero TypeScript errors
- [x] **VER-002**: Run `yarn lint` and fix ALL linting errors
  - Acceptance: Zero linting errors

---

### P1: Messaging - Types & Query Keys

- [x] **MSG-001**: Add messaging types to `/types/index.ts`
  - Types: `ConversationType`, `Conversation`, `ConversationParticipant`, `Message`
  - Types: `ConversationWithDetails`, `MessageWithSender`
  - Acceptance: Types compile correctly

- [x] **MSG-002**: Add conversations query keys to `/lib/queries/queryKeys.ts`
  - Pattern: `conversations.all`, `conversations.list()`, `conversations.detail(id)`, `conversations.messages(id)`
  - Also: `conversations.byGame(gameId)`, `conversations.direct(userId)`
  - Acceptance: Keys follow existing pattern

---

### P2: Messaging - API Functions

- [x] **MSG-003**: Create `/lib/queries/api/messages.ts`
  - Functions for conversations:
    - `getConversations()`: Get all user's conversations with last message
    - `getConversation(id)`: Get single conversation with participants
    - `createDirectConversation(userId)`: Create 1-on-1 conversation
    - `getOrCreateDirectConversation(userId)`: Get existing or create new
    - `getDirectConversation(userId)`: Get existing direct conversation
  - Acceptance: Functions compile, types correct

- [x] **MSG-004**: Add message functions to `/lib/queries/api/messages.ts`
  - Functions for messages:
    - `getMessages(conversationId, limit?, before?)`: Get messages with pagination
    - `sendMessage(conversationId, content)`: Send a message
    - `updateLastRead(conversationId)`: Mark conversation as read
  - Acceptance: Functions compile, types correct

- [x] **MSG-005**: Add game chat functions to `/lib/queries/api/messages.ts`
  - Functions for game chats:
    - `getGameConversation(gameId)`: Get conversation for a game
    - `createGameConversation(gameId)`: Create game group chat
    - `ensureGameConversation(gameId)`: Get or create game conversation
    - `addParticipant(conversationId, userId)`: Add user to conversation
    - `removeParticipant(conversationId, userId)`: Remove user from conversation
  - Acceptance: Functions compile, types correct

---

### P3: Messaging - React Query Hooks

- [x] **MSG-006**: Create `/hooks/queries/useMessages.ts` - Query hooks
  - Hooks:
    - `useConversations()`: Fetch all conversations
    - `useConversation(id)`: Fetch single conversation
    - `useMessages(conversationId)`: Fetch messages with infinite scroll
    - `useUnreadCount()`: Get total unread message count
  - Acceptance: Hooks work with proper caching

- [x] **MSG-007**: Add mutation hooks to `/hooks/queries/useMessages.ts`
  - Hooks:
    - `useSendMessage()`: Send message with optimistic update
    - `useCreateDirectConversation()`: Create direct conversation
    - `useMarkAsRead()`: Mark conversation as read
  - Acceptance: Mutations work with optimistic updates

- [x] **MSG-008**: Export hooks from `/hooks/queries/index.ts`
  - Export all message hooks and types
  - Acceptance: Clean exports, no TypeScript errors

---

### P4: Messaging - UI Components

- [x] **MSG-009**: Create `/components/messages/MessageBubble.tsx`
  - Props: `message`, `isOwnMessage`, `showAvatar?`
  - Display: Message content, timestamp, sender avatar (if group)
  - Styling: Right-aligned blue for own, left-aligned gray for others
  - Acceptance: Component renders correctly

- [x] **MSG-010**: Create `/components/messages/MessageInput.tsx`
  - Props: `onSend`, `disabled?`, `placeholder?`
  - Features: Text input, send button, disabled state
  - Validation: Cannot send empty messages
  - Acceptance: Input works correctly

- [x] **MSG-011**: Create `/components/messages/MessageThread.tsx`
  - Props: `messages`, `currentUserId`, `onLoadMore?`
  - Features: FlatList with inverted scroll, date separators, infinite scroll
  - Acceptance: Messages display correctly

- [ ] **MSG-012**: Create `/components/messages/ConversationItem.tsx`
  - Props: `conversation`, `onPress`
  - Display: Avatar, name, last message preview, time, unread indicator
  - Acceptance: Component renders correctly

- [ ] **MSG-013**: Create `/components/messages/ConversationList.tsx`
  - Props: `conversations`, `onPress`
  - Features: FlatList of ConversationItems, sorted by recent
  - Acceptance: List renders correctly

- [ ] **MSG-014**: Create `/components/messages/EmptyConversations.tsx`
  - Message: "No conversations yet. Connect with people to start chatting!"
  - Acceptance: Component renders

- [ ] **MSG-015**: Create `/components/messages/index.ts`
  - Export all message components
  - Acceptance: Clean exports

---

### P5: Messaging - Screens

- [ ] **MSG-016**: Create `/app/messages/_layout.tsx`
  - Stack layout for messages screens
  - Acceptance: Layout renders

- [ ] **MSG-017**: Create `/app/(tabs)/messages.tsx`
  - Messages tab showing conversation list
  - Features: Pull-to-refresh, loading state, empty state
  - Acceptance: Tab shows conversations

- [ ] **MSG-018**: Create `/app/messages/[id].tsx`
  - Conversation thread screen
  - Features: Header with name, message thread, input
  - Mark as read on open
  - Acceptance: Can view and send messages

- [ ] **MSG-019**: Update `/app/(tabs)/_layout.tsx` - Add Messages tab
  - Add Messages tab between Discover and My Hangouts (or appropriate position)
  - Icon: MessageSquare from lucide
  - Badge: Show unread count
  - Acceptance: Tab appears with badge

---

### P6: Messaging - Integration

- [ ] **MSG-020**: Add Message button to `/app/profile/[id].tsx`
  - Show "Message" button only for connected users
  - Navigate to conversation on press
  - Acceptance: Can start conversation from profile

- [ ] **MSG-021**: Add Game Chat button to `/app/hangout/[id]/index.tsx`
  - Show "Game Chat" button for accepted participants
  - Navigate to game conversation on press
  - Acceptance: Can access game chat from game details

- [ ] **MSG-022**: Update `/hooks/queries/useParticipants.ts` - Game chat integration
  - On accept: Add participant to game conversation
  - On reject/leave: Remove participant from game conversation
  - Acceptance: Participants auto-added/removed from chat

---

### P7: Push Notifications - New Types

- [ ] **PUSH-001**: Add join request notification
  - Send to host when someone requests to join their game
  - Payload: `{ type: "join_request_received", gameId, requesterId }`
  - Deep link: `/my-hangouts`
  - Acceptance: Host receives notification

- [ ] **PUSH-002**: Add connection request notification
  - Send when someone sends connection request
  - Payload: `{ type: "connection_request", requesterId }`
  - Deep link: `/profile/{requesterId}`
  - Acceptance: User receives notification

- [ ] **PUSH-003**: Add connection accepted notification
  - Send when connection request is accepted
  - Payload: `{ type: "connection_accepted", userId }`
  - Deep link: `/profile/{userId}`
  - Acceptance: Requester receives notification

- [ ] **PUSH-004**: Add new message notification
  - Send when new message received (not for own messages)
  - Payload: `{ type: "new_message", conversationId, senderId }`
  - Deep link: `/messages/{conversationId}`
  - Acceptance: Recipient receives notification

- [ ] **PUSH-005**: Update notification deep linking in `/providers/NotificationProvider.tsx`
  - Handle all new notification types
  - Route to correct screens
  - Acceptance: Tapping notifications opens correct screen

---

### P8: Final Verification

- [ ] **FIN-001**: Run full verification
  - `yarn lint` passes
  - `yarn tsc --noEmit` passes
  - All messaging features work
  - Acceptance: Zero errors

- [ ] **FIN-002**: Test messaging flows
  - Can send/receive direct messages
  - Can access game chat
  - Unread indicators work
  - Push notifications work
  - Acceptance: All flows functional

---

## Task Count Summary

| Phase     | Tasks  | Description             |
| --------- | ------ | ----------------------- |
| P0        | 2      | Foundation verification |
| P1        | 2      | Types & query keys      |
| P2        | 3      | API functions           |
| P3        | 3      | React Query hooks       |
| P4        | 7      | UI components           |
| P5        | 4      | Screens                 |
| P6        | 3      | Integration             |
| P7        | 5      | Push notifications      |
| P8        | 2      | Final verification      |
| **Total** | **31** |                         |

**Estimated Ralph loops: 25-35** (some tasks may be combined or split)

---

## Quick Reference

### Database Tables (Already Created)

- `conversations` - Direct and game chats
- `conversation_participants` - Chat membership
- `messages` - Text messages

### Key Files to Create

```
components/messages/
├── MessageBubble.tsx
├── MessageInput.tsx
├── MessageThread.tsx
├── ConversationItem.tsx
├── ConversationList.tsx
├── EmptyConversations.tsx
└── index.ts

app/
├── (tabs)/messages.tsx
└── messages/
    ├── _layout.tsx
    └── [id].tsx

lib/queries/api/messages.ts
hooks/queries/useMessages.ts
```

### Key Files to Modify

```
types/index.ts
lib/queries/queryKeys.ts
hooks/queries/index.ts
app/(tabs)/_layout.tsx
app/profile/[id].tsx
app/hangout/[id]/index.tsx
hooks/queries/useParticipants.ts
providers/NotificationProvider.tsx
```
