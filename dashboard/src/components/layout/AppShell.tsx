"use client";

import { AppShell as AstryxAppShell } from "@astryxdesign/core/AppShell";
import type { ReactNode } from "react";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <AstryxAppShell contentPadding={6} variant="wash" topNav={<Header />} sideNav={<Sidebar />}>
      {children}
    </AstryxAppShell>
  );
}
