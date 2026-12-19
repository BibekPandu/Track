"use client";

import { Avatar } from "@astryxdesign/core/Avatar";
import { Icon } from "@astryxdesign/core/Icon";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { isNavActive, visibleNavItems } from "@/constants/navigation";
import { PATHS } from "@/constants/paths";
import { useAuthStore } from "@/lib/auth-store";

export interface SidebarProps {
  isCollapsed?: boolean;
  onNavigate?: () => void;
}

export function Sidebar({ isCollapsed = false, onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const items = visibleNavItems(user);
  const workspaceItems = items.filter((item) => item.section === "workspace");
  const accountItems = items.filter((item) => item.section === "account");

  return (
    <div className="flex h-full flex-col justify-between gap-4 overflow-y-auto px-3 py-4">
      <div className="flex flex-col gap-5">
        {/* Brand header inside sidebar */}
        <NextLink
          href={PATHS.HOME}
          onClick={onNavigate}
          className={`flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-[#163832] ${
            isCollapsed ? "justify-center px-0" : ""
          }`}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#163832] text-[#DAF1DE] ring-1 ring-[#8EB69B]/25">
            <Icon icon="track:brand" size="sm" />
          </span>
          {!isCollapsed ? (
            <span className="truncate text-[1rem] font-bold tracking-[-0.015em] text-[#DAF1DE]">
              Pathline
            </span>
          ) : null}
        </NextLink>

        {/* Workspace links */}
        <nav aria-label="Workspace" className="flex flex-col gap-1">
          {!isCollapsed ? (
            <span className="px-3 pb-1 text-[0.6875rem] font-semibold tracking-[0.06em] text-[#8EB69B]/80 uppercase">
              Workspace
            </span>
          ) : null}

          {workspaceItems.map((item) => {
            const active = isNavActive(item.href, pathname);
            return (
              <NextLink
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                title={isCollapsed ? item.label : undefined}
                aria-current={active ? "page" : undefined}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.875rem] transition-colors duration-150 ${
                  isCollapsed ? "justify-center px-0" : "justify-between"
                } ${
                  active
                    ? "bg-[#DAF1DE] font-semibold text-[#051F20] shadow-[0_6px_16px_-6px_rgba(5,31,32,0.45)]"
                    : "font-medium text-[#DAF1DE]/85 hover:bg-[#163832] hover:text-[#DAF1DE]"
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Icon
                    icon={item.icon}
                    size="sm"
                    className={
                      active
                        ? "shrink-0 text-[#051F20]"
                        : "shrink-0 text-[#8EB69B] group-hover:text-[#DAF1DE]"
                    }
                  />
                  {!isCollapsed ? <span className="truncate">{item.label}</span> : null}
                </span>

                {!isCollapsed && item.badge ? (
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold tabular-nums ${
                      active
                        ? "bg-[#235347] text-[#DAF1DE]"
                        : "bg-[#163832] text-[#DAF1DE] ring-1 ring-[#8EB69B]/30"
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </NextLink>
            );
          })}
        </nav>

        {/* Account links */}
        {accountItems.length > 0 ? (
          <nav
            aria-label="Account"
            className="flex flex-col gap-1 border-t border-[#163832] pt-3"
          >
            {accountItems.map((item) => {
              const active = isNavActive(item.href, pathname);
              return (
                <NextLink
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  title={isCollapsed ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.875rem] transition-colors duration-150 ${
                    isCollapsed ? "justify-center px-0" : ""
                  } ${
                    active
                      ? "bg-[#DAF1DE] font-semibold text-[#051F20] shadow-[0_6px_16px_-6px_rgba(5,31,32,0.45)]"
                      : "font-medium text-[#DAF1DE]/85 hover:bg-[#163832] hover:text-[#DAF1DE]"
                  }`}
                >
                  <Icon
                    icon={item.icon}
                    size="sm"
                    className={
                      active
                        ? "shrink-0 text-[#051F20]"
                        : "shrink-0 text-[#8EB69B] group-hover:text-[#DAF1DE]"
                    }
                  />
                  {!isCollapsed ? <span className="truncate">{item.label}</span> : null}
                </NextLink>
              );
            })}
          </nav>
        ) : null}
      </div>

      {/* Footer user card */}
      <div
        className={`flex items-center gap-2.5 rounded-2xl bg-[#163832]/85 p-2.5 ring-1 ring-[#8EB69B]/20 ${
          isCollapsed ? "justify-center p-2" : ""
        }`}
      >
        <Avatar name={user?.name ?? "Map team"} size="xsm" tooltip={isCollapsed} />
        {!isCollapsed ? (
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-[0.8125rem] font-semibold text-[#DAF1DE]">
              {user?.name ?? "Map team"}
            </span>
            <span className="truncate text-[0.75rem] text-[#8EB69B]">
              {user?.role ?? "Path reviewer"}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
