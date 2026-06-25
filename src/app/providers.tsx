"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { useState } from "react";
import { ThemeProvider } from "@/components/Layout/ThemeProvider";

const ClientGbaProvider = dynamic(() => import("@/components/Emulator/GbaProviderClient"), {
  ssr: false,
});

export function Providers({ children }: Readonly<{ children: ReactNode }>) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ClientGbaProvider>{children}</ClientGbaProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
