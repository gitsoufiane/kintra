import { QueryClient } from "@tanstack/react-query";
import { AppState, AppStateStatus } from "react-native";

// Configure query client for React Native
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Stale time: 30 seconds - data is fresh for this duration
        staleTime: 30 * 1000,

        // Cache time: 5 minutes - unused data kept in cache
        gcTime: 5 * 60 * 1000,

        // Retry configuration for mobile networks
        retry: 2,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),

        // Disable refetch on window focus for mobile (handled separately via AppState)
        refetchOnWindowFocus: false,

        // Enable refetch on reconnect for offline recovery
        refetchOnReconnect: true,

        // Network mode for React Native
        networkMode: "online",
      },
      mutations: {
        // Retry mutations once on failure
        retry: 1,

        // Network mode
        networkMode: "online",
      },
    },
  });
}

// Singleton query client instance
let queryClientInstance: QueryClient | null = null;

export function getQueryClient() {
  if (!queryClientInstance) {
    queryClientInstance = createQueryClient();
  }
  return queryClientInstance;
}

// App state focus manager for React Native
// Refetches stale queries when app comes to foreground
export function setupAppStateFocusManager(queryClient: QueryClient) {
  let appState = AppState.currentState;

  const subscription = AppState.addEventListener(
    "change",
    (nextAppState: AppStateStatus) => {
      if (appState.match(/inactive|background/) && nextAppState === "active") {
        // App came to foreground - refetch stale queries
        queryClient.refetchQueries({ stale: true });
      }
      appState = nextAppState;
    },
  );

  return () => subscription.remove();
}
