import { create } from "zustand";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { getQueryClient } from "../lib/queryClient";
import { getExpoPushToken } from "../lib/notifications";
import { deletePushToken } from "../lib/queries/api/pushTokens";

type AuthState = {
  session: Session | null;
  user: User | null;
  initialized: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  initialize: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  user: null,
  initialized: false,

  initialize: () => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      set({
        session,
        user: session?.user ?? null,
        initialized: true,
      });
    });

    // Listen for auth changes
    supabase.auth.onAuthStateChange((_event, session) => {
      set({
        session,
        user: session?.user ?? null,
      });
    });
  },

  signIn: async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  },

  signUp: async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });
    return { error };
  },

  signOut: async () => {
    // Delete push token first (while we still have auth)
    try {
      const token = await getExpoPushToken();
      if (token) {
        await deletePushToken(token);
      }
    } catch (error) {
      console.error("Failed to delete push token:", error);
    }

    await supabase.auth.signOut();
    // Clear React Query cache on sign out
    getQueryClient().clear();
  },
}));
