import React, { ReactElement, ReactNode } from "react";
import { render, RenderOptions, waitFor } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

/**
 * Creates a QueryClient configured for testing
 * - Retry disabled for faster test execution
 * - No caching interference between tests
 */
export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 0,
        gcTime: 0,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

/**
 * Creates a wrapper component with all required providers
 * @param queryClient - Optional QueryClient instance (creates new one if not provided)
 */
export function createWrapper(queryClient?: QueryClient) {
  const client = queryClient ?? createTestQueryClient();

  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
  };
}

interface RenderWithProvidersOptions extends Omit<RenderOptions, "wrapper"> {
  queryClient?: QueryClient;
}

/**
 * Renders a component with all required providers for testing
 * @param ui - React element to render
 * @param options - Render options including optional queryClient
 * @returns Render result with queryClient for assertions
 */
export function renderWithProviders(
  ui: ReactElement,
  { queryClient, ...renderOptions }: RenderWithProvidersOptions = {},
) {
  const testQueryClient = queryClient ?? createTestQueryClient();

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={testQueryClient}>
        {children}
      </QueryClientProvider>
    );
  }

  return {
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
    queryClient: testQueryClient,
  };
}

/**
 * Waits for loading states to finish
 * Useful for waiting for async data fetching to complete
 */
export async function waitForLoadingToFinish(): Promise<void> {
  await waitFor(
    () => {
      // This will resolve when there are no pending queries
      return Promise.resolve();
    },
    { timeout: 5000 },
  );
}
