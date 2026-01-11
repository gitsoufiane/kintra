/**
 * Supabase Mock for Testing
 *
 * Provides mock implementations for:
 * - Auth methods (getUser, signIn, signUp, signOut)
 * - Query builder with chainable methods (from, select, eq, etc.)
 * - Storage methods (upload, list, remove, getPublicUrl)
 * - RPC functions
 */

import { User, Session } from "@supabase/supabase-js";

// Mock user for authenticated state
export const mockUser: User = {
  id: "test-user-id",
  email: "test@example.com",
  app_metadata: {},
  user_metadata: {},
  aud: "authenticated",
  created_at: new Date().toISOString(),
};

// Mock session
export const mockSession: Session = {
  access_token: "mock-access-token",
  refresh_token: "mock-refresh-token",
  token_type: "bearer",
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: mockUser,
};

// Type for query result
interface QueryResult<T = unknown> {
  data: T | null;
  error: Error | null;
  count?: number | null;
}

// Create a chainable query builder mock
function createQueryBuilder<T = unknown>(): {
  select: jest.Mock;
  insert: jest.Mock;
  update: jest.Mock;
  delete: jest.Mock;
  upsert: jest.Mock;
  eq: jest.Mock;
  neq: jest.Mock;
  gt: jest.Mock;
  gte: jest.Mock;
  lt: jest.Mock;
  lte: jest.Mock;
  in: jest.Mock;
  is: jest.Mock;
  like: jest.Mock;
  ilike: jest.Mock;
  or: jest.Mock;
  and: jest.Mock;
  order: jest.Mock;
  limit: jest.Mock;
  range: jest.Mock;
  single: jest.Mock;
  maybeSingle: jest.Mock;
  then: jest.Mock;
  _result: QueryResult<T>;
  _setResult: (result: QueryResult<T>) => void;
} {
  const result: QueryResult<T> = { data: null, error: null };

  const builder = {
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    upsert: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    neq: jest.fn().mockReturnThis(),
    gt: jest.fn().mockReturnThis(),
    gte: jest.fn().mockReturnThis(),
    lt: jest.fn().mockReturnThis(),
    lte: jest.fn().mockReturnThis(),
    in: jest.fn().mockReturnThis(),
    is: jest.fn().mockReturnThis(),
    like: jest.fn().mockReturnThis(),
    ilike: jest.fn().mockReturnThis(),
    or: jest.fn().mockReturnThis(),
    and: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    range: jest.fn().mockReturnThis(),
    single: jest.fn().mockImplementation(() => Promise.resolve(result)),
    maybeSingle: jest.fn().mockImplementation(() => Promise.resolve(result)),
    then: jest.fn().mockImplementation((resolve) => resolve(result)),
    _result: result,
    _setResult: (newResult: QueryResult<T>) => {
      result.data = newResult.data;
      result.error = newResult.error;
      result.count = newResult.count;
    },
  };

  // Make the builder itself a thenable
  Object.defineProperty(builder, "then", {
    value: (resolve: (value: QueryResult<T>) => void) => {
      return Promise.resolve(result).then(resolve);
    },
  });

  return builder;
}

// Storage bucket mock
function createStorageBucket() {
  return {
    upload: jest
      .fn()
      .mockResolvedValue({ data: { path: "test/path" }, error: null }),
    download: jest.fn().mockResolvedValue({ data: new Blob(), error: null }),
    list: jest.fn().mockResolvedValue({ data: [], error: null }),
    remove: jest.fn().mockResolvedValue({ data: [], error: null }),
    move: jest
      .fn()
      .mockResolvedValue({ data: { message: "Success" }, error: null }),
    copy: jest
      .fn()
      .mockResolvedValue({ data: { path: "copied/path" }, error: null }),
    createSignedUrl: jest.fn().mockResolvedValue({
      data: { signedUrl: "https://example.com/signed" },
      error: null,
    }),
    createSignedUrls: jest.fn().mockResolvedValue({ data: [], error: null }),
    getPublicUrl: jest.fn().mockReturnValue({
      data: { publicUrl: "https://example.com/public/avatar.jpg" },
    }),
  };
}

// Auth mock
export const mockAuth = {
  getUser: jest
    .fn()
    .mockResolvedValue({ data: { user: mockUser }, error: null }),
  getSession: jest
    .fn()
    .mockResolvedValue({ data: { session: mockSession }, error: null }),
  signInWithPassword: jest.fn().mockResolvedValue({
    data: { user: mockUser, session: mockSession },
    error: null,
  }),
  signUp: jest.fn().mockResolvedValue({
    data: { user: mockUser, session: mockSession },
    error: null,
  }),
  signOut: jest.fn().mockResolvedValue({ error: null }),
  signInWithOAuth: jest
    .fn()
    .mockResolvedValue({
      data: { url: "https://oauth.example.com" },
      error: null,
    }),
  resetPasswordForEmail: jest.fn().mockResolvedValue({ data: {}, error: null }),
  updateUser: jest
    .fn()
    .mockResolvedValue({ data: { user: mockUser }, error: null }),
  onAuthStateChange: jest.fn().mockReturnValue({
    data: { subscription: { unsubscribe: jest.fn() } },
  }),
};

// Storage mock
export const mockStorage = {
  from: jest.fn().mockReturnValue(createStorageBucket()),
  listBuckets: jest.fn().mockResolvedValue({ data: [], error: null }),
  getBucket: jest
    .fn()
    .mockResolvedValue({
      data: { id: "avatars", name: "avatars" },
      error: null,
    }),
  createBucket: jest
    .fn()
    .mockResolvedValue({ data: { name: "test" }, error: null }),
  deleteBucket: jest
    .fn()
    .mockResolvedValue({ data: { message: "Deleted" }, error: null }),
  emptyBucket: jest
    .fn()
    .mockResolvedValue({ data: { message: "Emptied" }, error: null }),
};

// Query builders cache (to maintain references for assertions)
const queryBuilders: Record<string, ReturnType<typeof createQueryBuilder>> = {};

// Main supabase mock
export const mockSupabase = {
  auth: mockAuth,
  storage: mockStorage,
  from: jest.fn((table: string) => {
    if (!queryBuilders[table]) {
      queryBuilders[table] = createQueryBuilder();
    }
    return queryBuilders[table];
  }),
  rpc: jest.fn().mockResolvedValue({ data: null, error: null }),
  channel: jest.fn().mockReturnValue({
    on: jest.fn().mockReturnThis(),
    subscribe: jest.fn().mockReturnValue({ unsubscribe: jest.fn() }),
  }),
  removeChannel: jest.fn().mockResolvedValue("ok"),
};

// Helper to get a specific table's query builder for assertions
export function getQueryBuilder(table: string) {
  return queryBuilders[table];
}

// Helper to reset all mocks
export function resetSupabaseMocks() {
  Object.values(queryBuilders).forEach((builder) => {
    Object.values(builder).forEach((method) => {
      if (typeof method === "function" && "mockClear" in method) {
        method.mockClear();
      }
    });
  });

  // Clear the cache
  Object.keys(queryBuilders).forEach((key) => delete queryBuilders[key]);

  // Reset all auth mocks
  Object.values(mockAuth).forEach((method) => {
    if (typeof method === "function" && "mockClear" in method) {
      method.mockClear();
    }
  });

  // Reset storage.from to return fresh buckets
  mockStorage.from.mockClear();
  mockStorage.from.mockReturnValue(createStorageBucket());

  // Reset other mocks
  mockSupabase.from.mockClear();
  mockSupabase.rpc.mockClear();
}

// Helper to set authenticated state
export function setAuthenticatedUser(user: User | null) {
  if (user) {
    mockAuth.getUser.mockResolvedValue({ data: { user }, error: null });
    mockAuth.getSession.mockResolvedValue({
      data: { session: { ...mockSession, user } },
      error: null,
    });
  } else {
    mockAuth.getUser.mockResolvedValue({ data: { user: null }, error: null });
    mockAuth.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });
  }
}

// Helper to set query result for a table
export function setQueryResult<T>(
  table: string,
  result: { data: T; error?: Error | null; count?: number },
) {
  const builder = mockSupabase.from(table);
  builder._setResult({
    data: result.data,
    error: result.error ?? null,
    count: result.count,
  });
}

// Default export for jest.mock
export default mockSupabase;
