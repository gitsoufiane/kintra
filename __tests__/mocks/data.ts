import type {
  Profile,
  Game,
  Connection,
  Conversation,
  ConversationWithDetails,
  Message,
  MessageWithSender,
  ConversationParticipant,
  ProfileSkillLevel,
  GameParticipant,
} from "@/types";

// Helper to generate UUIDs
let idCounter = 0;
const generateId = () => `test-id-${++idCounter}`;

// Helper to generate ISO dates
const now = new Date().toISOString();
const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // +1 day

// ============================================
// Factory Functions
// ============================================

export function createMockProfile(overrides?: Partial<Profile>): Profile {
  const id = generateId();
  return {
    id,
    display_name: `Test User ${id}`,
    avatar_url: null,
    bio: "A test user bio",
    preferred_activities: ["bowling", "tennis"],
    city: "San Francisco",
    state: "CA",
    lat: 37.7749,
    lng: -122.4194,
    visibility: "public",
    created_at: now,
    updated_at: now,
    ...overrides,
  };
}

export function createMockGame(overrides?: Partial<Game>): Game {
  const id = generateId();
  return {
    id,
    creator_id: generateId(),
    activity_type: "bowling",
    title: `Test Game ${id}`,
    description: "A test game description",
    location_name: "Test Location",
    location_lat: 37.7749,
    location_lng: -122.4194,
    scheduled_at: futureDate,
    max_players: 4,
    current_players: 1,
    skill_level: "intermediate",
    status: "open",
    created_at: now,
    updated_at: now,
    ...overrides,
  };
}

export function createMockConnection(
  overrides?: Partial<Connection>,
): Connection {
  return {
    id: generateId(),
    requester_id: generateId(),
    receiver_id: generateId(),
    status: "pending",
    created_at: now,
    updated_at: now,
    ...overrides,
  };
}

export function createMockConversation(
  overrides?: Partial<Conversation>,
): Conversation {
  return {
    id: generateId(),
    type: "direct",
    game_id: null,
    created_at: now,
    updated_at: now,
    ...overrides,
  };
}

export function createMockMessage(overrides?: Partial<Message>): Message {
  return {
    id: generateId(),
    conversation_id: generateId(),
    sender_id: generateId(),
    content: "Test message content",
    created_at: now,
    ...overrides,
  };
}

// ============================================
// Extended Factory Functions
// ============================================

export function createMockProfileSkillLevel(
  overrides?: Partial<ProfileSkillLevel>,
): ProfileSkillLevel {
  return {
    id: generateId(),
    profile_id: generateId(),
    activity_type: "bowling",
    skill_level: "intermediate",
    created_at: now,
    updated_at: now,
    ...overrides,
  };
}

export function createMockGameParticipant(
  overrides?: Partial<GameParticipant>,
): GameParticipant {
  return {
    id: generateId(),
    game_id: generateId(),
    participant_id: generateId(),
    status: "pending",
    created_at: now,
    ...overrides,
  };
}

export function createMockConversationParticipant(
  overrides?: Partial<ConversationParticipant>,
): ConversationParticipant {
  return {
    id: generateId(),
    conversation_id: generateId(),
    user_id: generateId(),
    last_read_at: null,
    joined_at: now,
    ...overrides,
  };
}

export function createMockMessageWithSender(
  overrides?: Partial<MessageWithSender>,
): MessageWithSender {
  const sender = createMockProfile();
  return {
    id: generateId(),
    conversation_id: generateId(),
    sender_id: sender.id,
    content: "Test message content",
    created_at: now,
    sender,
    ...overrides,
  };
}

export function createMockConversationWithDetails(
  overrides?: Partial<ConversationWithDetails>,
): ConversationWithDetails {
  const conversation = createMockConversation();
  const participant = createMockConversationParticipant({
    conversation_id: conversation.id,
  });
  return {
    ...conversation,
    participants: [participant],
    last_message: createMockMessage({ conversation_id: conversation.id }),
    unread_count: 0,
    ...overrides,
  };
}

// ============================================
// Pre-built Mock Data Collections
// ============================================

export const mockProfiles: Profile[] = [
  createMockProfile({
    id: "profile-1",
    display_name: "Alice Johnson",
    bio: "Love playing tennis on weekends",
    preferred_activities: ["tennis", "pickleball"],
  }),
  createMockProfile({
    id: "profile-2",
    display_name: "Bob Smith",
    bio: "Bowling enthusiast",
    preferred_activities: ["bowling", "billiards"],
  }),
  createMockProfile({
    id: "profile-3",
    display_name: "Charlie Brown",
    bio: "Chess player looking for matches",
    preferred_activities: ["chess", "hiking"],
  }),
];

export const mockGames: Game[] = [
  createMockGame({
    id: "game-1",
    creator_id: "profile-1",
    activity_type: "tennis",
    title: "Saturday Tennis Match",
    location_name: "Central Park Tennis Courts",
    max_players: 4,
    current_players: 2,
    skill_level: "intermediate",
    creator: mockProfiles[0],
  }),
  createMockGame({
    id: "game-2",
    creator_id: "profile-2",
    activity_type: "bowling",
    title: "Friday Night Bowling",
    location_name: "Lucky Strike Lanes",
    max_players: 6,
    current_players: 3,
    skill_level: "beginner",
    creator: mockProfiles[1],
  }),
  createMockGame({
    id: "game-3",
    creator_id: "profile-3",
    activity_type: "chess",
    title: "Chess Tournament Prep",
    location_name: "City Library",
    max_players: 2,
    current_players: 1,
    skill_level: "advanced",
    status: "full",
    creator: mockProfiles[2],
  }),
];

export const mockConnections: Connection[] = [
  createMockConnection({
    id: "connection-1",
    requester_id: "profile-1",
    receiver_id: "profile-2",
    status: "accepted",
    requester: mockProfiles[0],
    receiver: mockProfiles[1],
  }),
  createMockConnection({
    id: "connection-2",
    requester_id: "profile-3",
    receiver_id: "profile-1",
    status: "pending",
    requester: mockProfiles[2],
    receiver: mockProfiles[0],
  }),
];

export const mockConversations: ConversationWithDetails[] = [
  createMockConversationWithDetails({
    id: "conversation-1",
    type: "direct",
    other_user: mockProfiles[1],
    last_message: createMockMessage({
      conversation_id: "conversation-1",
      sender_id: "profile-2",
      content: "See you at the bowling alley!",
    }),
    unread_count: 1,
  }),
  createMockConversationWithDetails({
    id: "conversation-2",
    type: "game",
    game_id: "game-1",
    game: mockGames[0],
    last_message: createMockMessage({
      conversation_id: "conversation-2",
      sender_id: "profile-1",
      content: "Don't forget to bring your racket",
    }),
    unread_count: 0,
  }),
];

export const mockMessages: MessageWithSender[] = [
  createMockMessageWithSender({
    id: "message-1",
    conversation_id: "conversation-1",
    sender_id: "profile-1",
    content: "Hey, want to play bowling this weekend?",
    sender: mockProfiles[0],
  }),
  createMockMessageWithSender({
    id: "message-2",
    conversation_id: "conversation-1",
    sender_id: "profile-2",
    content: "Sure! What time works for you?",
    sender: mockProfiles[1],
  }),
  createMockMessageWithSender({
    id: "message-3",
    conversation_id: "conversation-1",
    sender_id: "profile-1",
    content: "How about 7 PM?",
    sender: mockProfiles[0],
  }),
  createMockMessageWithSender({
    id: "message-4",
    conversation_id: "conversation-1",
    sender_id: "profile-2",
    content: "See you at the bowling alley!",
    sender: mockProfiles[1],
  }),
];

// ============================================
// Reset function for tests
// ============================================

export function resetIdCounter() {
  idCounter = 0;
}
