import { useGreeting } from "@/hooks/useGreeting";
import { formatToday } from "@/lib/utils";

interface GreetingSectionProps {
  userName?: string;
}

/** Dynamic, time-aware greeting header for the dashboard. */
export function GreetingSection({ userName = "there" }: GreetingSectionProps) {
  const greeting = useGreeting();

  return (
    <header className="animate-fade-in">
      <p className="text-sm font-medium text-content-tertiary">
        {formatToday()}
      </p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-content-primary">
        {greeting}, {userName}
      </h1>
      <p className="mt-2 text-base text-content-secondary">
        How are you feeling right now?
      </p>
    </header>
  );
}
