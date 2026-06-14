import { useEffect, useState } from "react";
import { getGreeting } from "@/lib/utils";

/**
 * Returns a time-of-day aware greeting that updates itself if the app stays
 * open across a boundary (e.g. morning → afternoon).
 */
export function useGreeting(): string {
  const [greeting, setGreeting] = useState(() => getGreeting());

  useEffect(() => {
    const id = window.setInterval(() => {
      setGreeting(getGreeting());
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  return greeting;
}
