import React, { useEffect, useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import {
  createQueryClient,
  setupAppStateFocusManager,
} from "@/lib/queryClient";

interface QueryProviderProps {
  children: React.ReactNode;
}

export function QueryProvider({ children }: QueryProviderProps) {
  // Create client once on mount
  const [queryClient] = useState(() => createQueryClient());

  // Setup app state focus manager
  useEffect(() => {
    const cleanup = setupAppStateFocusManager(queryClient);
    return cleanup;
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
