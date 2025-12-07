"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

interface ReactQueryProviderProps {
  children: React.ReactNode;
}

interface CustomError {
  status?: number;
  message?: string;
}

export default function ReactQueryProvider({
  children,
}: ReactQueryProviderProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 2 * 60 * 1000,
            gcTime: 10 * 60 * 1000,
            retry: (failureCount, error: CustomError) => {
              if (error?.status && error.status >= 400 && error.status < 500) {
                return false;
              }
              return failureCount < 3;
            },
            refetchOnWindowFocus: process.env.NODE_ENV === "production",
            refetchOnMount: true,
            refetchOnReconnect: true,
            retryDelay: (attemptIndex) =>
              Math.min(1000 * 2 ** attemptIndex, 30000),
          },
          mutations: {
            onError: (error: CustomError) => {
              if (error?.status === 401) {
                toast.error("Session expirée");
              } else if (error?.status === 403) {
                toast.error("Permission refusée");
              } else if (error?.status && error.status >= 500) {
                toast.error("Erreur serveur");
              } else {
                toast.error("Erreur d'opération");
              }
            },
            retry: 1,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
