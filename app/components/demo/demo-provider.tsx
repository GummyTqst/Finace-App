"use client";

import { createContext, useContext, type ReactNode } from "react";

const DemoContext = createContext(false);
export const DemoProvider = DemoContext.Provider;
export function useDemo() { return useContext(DemoContext); }

/** Native disabled controls keep the real layout while preventing demo mutations. */
export function DemoControls({ children }: { children: ReactNode }) {
  const demo = useDemo();
  return <fieldset disabled={demo} className="min-w-0 border-0 p-0 m-0 disabled:cursor-not-allowed">{children}</fieldset>;
}
