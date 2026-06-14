import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";

/** Top-level shell: persistent sidebar + scrollable routed content area. */
export function AppLayout() {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-surface-base text-content-primary">
      <Sidebar />
      <main className="relative flex-1 overflow-y-auto">
        {/* Ambient gradient glow for depth. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-accent/[0.07] to-transparent"
        />
        <div className="relative mx-auto w-full max-w-5xl px-8 py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
