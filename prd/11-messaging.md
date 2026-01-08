# PRD 11: Messaging System

## Overview

In-app messaging allows users to communicate with their connections and game participants. The system supports:

1. **Direct Messages** - 1-on-1 conversations between connected users
2. **Game Chats** - Group conversations for game participants

**Scope:** Text-only messages for MVP (images and voice in future)

---

## Prerequisites

- PRD 01 completed (database with messaging tables)
- PRD 10 completed (connections system)
- PRD 08 completed (push notifications)

---

## User Stories

### Direct Messages

1. **As a connected user**, I want to start a conversation with my connection
2. **As a user**, I want to see all my conversations in one place
3. **As a user**, I want to send text messages to my connections
4. **As a user**, I want to see when messages were sent
5. **As a user**, I want to see unread message indicators

### Game Chats

6. **As a game participant**, I want to chat with other accepted players
7. **As a game host**, I want to communicate logistics to all participants
8. **As a participant**, I want to be automatically added to game chat when accepted

### Notifications

9. **As a user**, I want to receive push notifications for new messages
10. **As a user**, I want to tap a notification and go directly to the conversation

---

## Architecture

### Messaging Flow Diagram

```mermaid
flowchart TB
    subgraph DirectMessages[Direct Messages]
        A[View Connection Profile] --> B[Tap "Message" Button]
        B --> C{Conversation Exists?}
        C -->|Yes| D[Open Existing Conversation]
        C -->|No| E[Create New Conversation]
        E --> F[Add Both Users as Participants]
        F --> D
    end

    subgraph GameChats[Game Chats]
        G[Host Creates Game] --> H[Game Conversation Created]
        I[Player Accepted] --> J[Add to Game Conversation]
        K[Player Leaves/Rejected] --> L[Remove from Conversation]
    end

    subgraph Messaging[Send Message]
        D --> M[Type Message]
        M --> N[Send]
        N --> O[Insert into messages table]
        O --> P[Update conversation.updated_at]
        P --> Q[Send Push to Recipients]
    end
```

### Conversation Types

```mermaid
erDiagram
    DIRECT_CONVERSATION {
        uuid id
        text type "direct"
        uuid game_id "null"
    }

    GAME_CONVERSATION {
        uuid id
        text type "game"
        uuid game_id "FK to games"
    }

    DIRECT_CONVERSATION ||--|| TWO_PARTICIPANTS : has
    GAME_CONVERSATION ||--o{ MANY_PARTICIPANTS : has
```

---

## Database Schema

### conversations

```sql
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL CHECK (type IN ('direct', 'game')),
  game_id UUID REFERENCES games(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

| Column     | Type        | Description                          |
| ---------- | ----------- | ------------------------------------ |
| id         | UUID        | Primary key                          |
| type       | TEXT        | 'direct' or 'game'                   |
| game_id    | UUID        | FK to games (null for direct)        |
| created_at | TIMESTAMPTZ | When conversation was created        |
| updated_at | TIMESTAMPTZ | Last message timestamp (for sorting) |

### conversation_participants

```sql
CREATE TABLE conversation_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  last_read_at TIMESTAMPTZ DEFAULT NOW(),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(conversation_id, user_id)
);
```

| Column          | Type        | Description                   |
| --------------- | ----------- | ----------------------------- |
| id              | UUID        | Primary key                   |
| conversation_id | UUID        | FK to conversations           |
| user_id         | UUID        | FK to profiles                |
| last_read_at    | TIMESTAMPTZ | When user last read messages  |
| joined_at       | TIMESTAMPTZ | When user joined conversation |

### messages

```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

| Column          | Type        | Description           |
| --------------- | ----------- | --------------------- |
| id              | UUID        | Primary key           |
| conversation_id | UUID        | FK to conversations   |
| sender_id       | UUID        | FK to profiles        |
| content         | TEXT        | Message text content  |
| created_at      | TIMESTAMPTZ | When message was sent |

---

## Components

### ConversationList

**File:** `/components/messages/ConversationList.tsx`

Displays all user's conversations sorted by most recent activity.

**Props:**

```typescript
interface ConversationListProps {
  conversations: ConversationWithDetails[];
  onPress: (conversation: ConversationWithDetails) => void;
}
```

**Display per item:**

- Avatar (other user for direct, game icon for game chats)
- Name (other user's name or game title)
- Last message preview (truncated)
- Time since last message
- Unread indicator (dot or count)

---

### ConversationItem

**File:** `/components/messages/ConversationItem.tsx`

Single row in conversation list.

**Props:**

```typescript
interface ConversationItemProps {
  conversation: ConversationWithDetails;
  onPress: () => void;
}
```

---

### MessageThread

**File:** `/components/messages/MessageThread.tsx`

Displays messages in a conversation with scrolling.

**Props:**

```typescript
interface MessageThreadProps {
  messages: Message[];
  currentUserId: string;
  onLoadMore?: () => void;
}
```

**Features:**

- Messages grouped by date
- Sender's messages on right (blue)
- Received messages on left (gray)
- Timestamp below each message
- Infinite scroll for older messages

---

### MessageBubble

**File:** `/components/messages/MessageBubble.tsx`

Single message display.

**Props:**

```typescript
interface MessageBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  showAvatar?: boolean;
}
```

---

### MessageInput

**File:** `/components/messages/MessageInput.tsx`

Text input with send button.

**Props:**

```typescript
interface MessageInputProps {
  onSend: (content: string) => void;
  disabled?: boolean;
  placeholder?: string;
}
```

---

### EmptyConversations

**File:** `/components/messages/EmptyConversations.tsx`

Empty state when user has no conversations.

**Message:** "No conversations yet. Connect with people to start chatting!"

---

## Screens

### Messages Tab

**File:** `/app/(tabs)/messages.tsx`

List of all user's conversations.

```
┌─────────────────────────────┐
│  Messages                    │
├─────────────────────────────┤
│  ┌───────────────────────┐  │
│  │ [Avatar] Sarah J.     │  │
│  │ Hey, are we still on  │  │
│  │ for bowling?  • 2m    │  │
│  └───────────────────────┘  │
│  ┌───────────────────────┐  │
│  │ [🎳] Bowling Night    │  │
│  │ Mike: I'll bring      │  │
│  │ the snacks • 1h       │  │
│  └───────────────────────┘  │
│  ┌───────────────────────┐  │
│  │ [Avatar] John D.   🔵 │  │
│  │ Thanks for connecting │  │
│  │              • 3h     │  │
│  └───────────────────────┘  │
│                              │
│  [Empty state if no convos]  │
└─────────────────────────────┘
```

---

### Conversation Thread

**File:** `/app/messages/[id].tsx`

Single conversation view with message thread and input.

```
┌─────────────────────────────┐
│  ← Sarah Johnson             │
├─────────────────────────────┤
│        Today                 │
│                              │
│  Hey! Are we still on for   │
│  bowling tonight?           │
│                    12:30 PM │
│                              │
│            Yes, absolutely! │
│            See you at 7!    │
│            12:32 PM         │
│                              │
│  Perfect! I'll bring my     │
│  own ball this time 🎳      │
│                    12:35 PM │
│                              │
├─────────────────────────────┤
│  [Type a message...]   [➤]  │
└─────────────────────────────┘
```

---

## Data Layer

### API Functions

**File:** `/lib/queries/api/messages.ts`

```typescript
// Conversations
async function getConversations(): Promise<ConversationWithDetails[]>;
async function getConversation(id: string): Promise<ConversationWithDetails>;
async function createDirectConversation(userId: string): Promise<Conversation>;
async function getDirectConversation(
  userId: string,
): Promise<Conversation | null>;
async function getGameConversation(
  gameId: string,
): Promise<Conversation | null>;
async function createGameConversation(gameId: string): Promise<Conversation>;

// Messages
async function getMessages(
  conversationId: string,
  limit?: number,
  before?: string,
): Promise<Message[]>;
async function sendMessage(
  conversationId: string,
  content: string,
): Promise<Message>;

// Participants
async function addParticipant(
  conversationId: string,
  userId: string,
): Promise<void>;
async function removeParticipant(
  conversationId: string,
  userId: string,
): Promise<void>;
async function updateLastRead(conversationId: string): Promise<void>;

// Helpers
async function getOrCreateDirectConversation(
  userId: string,
): Promise<Conversation>;
async function ensureGameConversation(gameId: string): Promise<Conversation>;
```

---

### React Query Hooks

**File:** `/hooks/queries/useMessages.ts`

```typescript
// Queries
function useConversations(): UseQueryResult<ConversationWithDetails[]>;
function useConversation(id: string): UseQueryResult<ConversationWithDetails>;
function useMessages(conversationId: string): UseInfiniteQueryResult<Message[]>;

// Mutations
function useSendMessage(): UseMutationResult<Message, Error, SendMessageInput>;
function useCreateDirectConversation(): UseMutationResult<
  Conversation,
  Error,
  string
>;
function useMarkAsRead(): UseMutationResult<void, Error, string>;

// Helpers
function useUnreadCount(): number;
```

---

### Query Keys

```typescript
queryKeys.conversations = {
  all: ["conversations"] as const,
  list: () => [...queryKeys.conversations.all, "list"] as const,
  detail: (id: string) => [...queryKeys.conversations.all, id] as const,
  messages: (id: string) =>
    [...queryKeys.conversations.detail(id), "messages"] as const,
  byGame: (gameId: string) =>
    [...queryKeys.conversations.all, "game", gameId] as const,
  direct: (userId: string) =>
    [...queryKeys.conversations.all, "direct", userId] as const,
};
```

---

## Integration Points

### Starting a Conversation (from Profile)

**File:** `/app/profile/[id].tsx`

```typescript
// Add "Message" button for connected users
const { mutate: createConversation } = useCreateDirectConversation();

const handleMessage = async () => {
  const conversation = await createConversation(userId);
  router.push(`/messages/${conversation.id}`);
};

// Show button only if connected
{connectionStatus === 'accepted' && (
  <Button onPress={handleMessage}>Message</Button>
)}
```

---

### Game Chat Integration

**File:** `/hooks/queries/useParticipants.ts`

When player is accepted:

```typescript
// In useAcceptRequest mutation
onSuccess: async (_, { gameId, participantId }) => {
  // ... existing logic

  // Add to game conversation
  const gameConvo = await ensureGameConversation(gameId);
  await addParticipant(gameConvo.id, participantId);
};
```

When player leaves or is rejected:

```typescript
// In useLeaveGame / useRejectRequest
onSuccess: async (_, { gameId, participantId }) => {
  // ... existing logic

  // Remove from game conversation
  const gameConvo = await getGameConversation(gameId);
  if (gameConvo) {
    await removeParticipant(gameConvo.id, participantId);
  }
};
```

---

### Game Details Chat Button

**File:** `/app/hangout/[id]/index.tsx`

```typescript
// Add chat button for participants
const { data: participation } = useMyParticipation(gameId);

{participation?.status === 'accepted' && (
  <Button onPress={() => router.push(`/messages/${gameConversationId}`)}>
    Game Chat
  </Button>
)}
```

---

## Tab Navigator Update

**File:** `/app/(tabs)/_layout.tsx`

Add Messages tab with unread badge:

```typescript
<Tabs.Screen
  name="messages"
  options={{
    title: "Messages",
    tabBarIcon: ({ color }) => <MessageSquare color={color} />,
    tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
  }}
/>
```

---

## Message Validation

**File:** `/lib/validation.ts`

```typescript
const messageSchema = z.object({
  content: z
    .string()
    .min(1, "Message cannot be empty")
    .max(1000, "Message too long (max 1000 characters)"),
});
```

---

## Files Summary

### Create

| File                                          | Purpose                     |
| --------------------------------------------- | --------------------------- |
| `/app/(tabs)/messages.tsx`                    | Messages tab screen         |
| `/app/messages/_layout.tsx`                   | Messages stack layout       |
| `/app/messages/[id].tsx`                      | Conversation thread screen  |
| `/components/messages/ConversationList.tsx`   | Conversation list           |
| `/components/messages/ConversationItem.tsx`   | Single conversation row     |
| `/components/messages/MessageThread.tsx`      | Message thread display      |
| `/components/messages/MessageBubble.tsx`      | Single message bubble       |
| `/components/messages/MessageInput.tsx`       | Message input with send     |
| `/components/messages/EmptyConversations.tsx` | Empty state                 |
| `/components/messages/index.ts`               | Component exports           |
| `/hooks/queries/useMessages.ts`               | Messaging React Query hooks |
| `/lib/queries/api/messages.ts`                | Messaging API functions     |

### Modify

| File                                | Changes                   |
| ----------------------------------- | ------------------------- |
| `/app/(tabs)/_layout.tsx`           | Add Messages tab          |
| `/app/profile/[id].tsx`             | Add Message button        |
| `/app/hangout/[id]/index.tsx`       | Add Game Chat button      |
| `/hooks/queries/useParticipants.ts` | Add/remove from game chat |
| `/lib/queries/queryKeys.ts`         | Add conversations keys    |
| `/types/index.ts`                   | Add messaging types       |

---

## Push Notifications

See PRD 08 for notification implementation:

- New message notification sent to recipients
- Tapping notification opens conversation
- No notification if user has conversation open

---

## Real-time Updates (Future)

For MVP, conversations refresh on focus. Future improvement:

```typescript
// Supabase Realtime subscription
supabase
  .channel("messages")
  .on(
    "postgres_changes",
    {
      event: "INSERT",
      schema: "public",
      table: "messages",
      filter: `conversation_id=eq.${conversationId}`,
    },
    (payload) => {
      // Add new message to cache
      queryClient.setQueryData(
        queryKeys.conversations.messages(conversationId),
        (old) => [...old, payload.new],
      );
    },
  )
  .subscribe();
```

---

## Acceptance Criteria

### Conversations

- [ ] Messages tab shows conversation list
- [ ] Conversations sorted by most recent
- [ ] Unread indicator shown for new messages
- [ ] Empty state shown when no conversations
- [ ] Tab badge shows total unread count

### Direct Messages

- [ ] Can start conversation with connected user
- [ ] Message button only shown for connections
- [ ] Conversation persists between sessions
- [ ] Can view message history

### Game Chats

- [ ] Game conversation created on first acceptance
- [ ] Participants added when accepted
- [ ] Participants removed when leaving/rejected
- [ ] Game chat accessible from game details
- [ ] Game title shown as conversation name

### Message Thread

- [ ] Messages display correctly (sent/received styling)
- [ ] Timestamps shown per message
- [ ] Date separators between days
- [ ] Scroll to load older messages
- [ ] New messages appear at bottom

### Sending Messages

- [ ] Can type and send messages
- [ ] Message appears immediately (optimistic)
- [ ] Input clears after send
- [ ] Cannot send empty messages
- [ ] 1000 character limit enforced

### Notifications

- [ ] Push notification for new messages
- [ ] Notification opens correct conversation
- [ ] No notification for own messages

### General

- [ ] No TypeScript errors
- [ ] Responsive on all screen sizes
