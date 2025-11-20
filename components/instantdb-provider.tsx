"use client";

import { ReactNode } from "react";
import { db } from "@/lib/instant";

// InstantDB auth is handled globally through the db instance
// No explicit provider needed, but we keep this for consistency
export function InstantDBProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

