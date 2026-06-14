import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  BarChart3,
  Settings,
  Moon,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/types";

const NAV_ITEMS: NavItem[] = [
  { key: "dashboard", label: "Dashboard", path: "/" },
  { key: "journal", label: "Journal", path: "/journal" },
  { key: "analytics", label: "Analytics", path: "/analytics" },
  { key: "settings", label: "Settings", path: "/settings" },
];

const ICONS: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  journal: BookOpen,
  analytics: BarChart3,
  settings: Settings,
};

/** Fixed left navigation rail. */
export function Sidebar() {
  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-surface-border bg-surface-raised/60 backdrop-blur-xl">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-6 py-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent shadow-glow">
          <Moon className="h-5 w-5 text-white" strokeWidth={2.2} />
        </div>
        <div className="leading-tight">
          <p className="text-base font-semibold text-content-primary">
            MoodSpace
          </p>
          <p className="text-xs text-content-tertiary">Mood journal</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-1 px-3 py-2">
        {NAV_ITEMS.map((item) => {
          const Icon = ICONS[item.key];
          return (
            <NavLink
              key={item.key}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                cn(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium",
                  "transition-all duration-200",
                  isActive
                    ? "bg-accent-soft text-content-primary"
                    : "text-content-secondary hover:bg-surface-overlay hover:text-content-primary",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn(
                      "h-[18px] w-[18px] transition-colors",
                      isActive ? "text-accent" : "text-content-tertiary",
                    )}
                    strokeWidth={2}
                  />
                  {item.label}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-5">
        <p className="text-[11px] text-content-tertiary">
          v0.1.0 · Local & private
        </p>
      </div>
    </aside>
  );
}
