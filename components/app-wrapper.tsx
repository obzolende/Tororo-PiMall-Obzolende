"use client";

import type { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";

import { PiAuthProvider } from "@/contexts/pi-auth-context";

export function AppWrapper({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <SessionProvider>
      <PiAuthProvider>
        {children}
      </PiAuthProvider>
    </SessionProvider>
  );
}