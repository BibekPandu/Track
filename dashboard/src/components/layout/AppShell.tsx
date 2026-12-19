"use client";

import { useState, type ReactNode } from "react";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

export function AppShell({ children }: { children: ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleToggleSidebar = () => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setIsMobileMenuOpen((prev) => !prev);
      return;
    }
    setIsSidebarOpen((prev) => !prev);
  };

  return (
    <div className="flex min-h-dvh w-full bg-[#EBF5EE]">
      {/* Desktop collapsible sidebar */}
      <aside
        aria-label="Workspace navigation"
        className={`sticky top-0 hidden h-dvh shrink-0 flex-col bg-[#0B2B26] transition-[width] duration-200 ease-out lg:flex ${
          isSidebarOpen ? "w-[240px]" : "w-[76px]"
        }`}
      >
        <Sidebar isCollapsed={!isSidebarOpen} />
      </aside>

      {/* Mobile slide-over drawer */}
      {isMobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-[#051F20]/50 backdrop-blur-[2px]"
          />
          <aside
            aria-label="Workspace navigation"
            className="relative z-10 flex h-full w-[256px] flex-col bg-[#0B2B26] shadow-2xl"
          >
            <Sidebar
              isCollapsed={false}
              onNavigate={() => setIsMobileMenuOpen(false)}
            />
          </aside>
        </div>
      ) : null}

      {/* Right column: sticky light header + scrollable main canvas */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={handleToggleSidebar}
        />
        <main className="mx-auto w-full max-w-[1440px] min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          {children}
        </main>
      </div>
    </div>
  );
}
