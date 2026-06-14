import type { ReactNode } from "react";

interface PagePlaceholderProps {
  title: string;
  description: string;
  icon?: ReactNode;
}

/** Tasteful empty/placeholder state for not-yet-built pages. */
export function PagePlaceholder({
  title,
  description,
  icon,
}: PagePlaceholderProps) {
  return (
    <div className="flex min-h-[60vh] animate-fade-in flex-col items-center justify-center text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-surface-raised shadow-soft">
        {icon ?? <span className="text-3xl">🌙</span>}
      </div>
      <h1 className="text-2xl font-semibold tracking-tight text-content-primary">
        {title}
      </h1>
      <p className="mt-2 max-w-sm text-sm text-content-secondary">
        {description}
      </p>
      <span className="mt-4 rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
        Coming in a future phase
      </span>
    </div>
  );
}
