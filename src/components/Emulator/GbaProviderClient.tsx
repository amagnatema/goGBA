"use client";

import type { ReactNode } from "react";
import { GbaProvider } from "react-gbajs";

export default function GbaProviderClient({ children }: Readonly<{ children: ReactNode }>) {
  return <GbaProvider>{children}</GbaProvider>;
}
