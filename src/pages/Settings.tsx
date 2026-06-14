import { Settings as SettingsIcon } from "lucide-react";
import { PagePlaceholder } from "@/components/layout/PagePlaceholder";

export function Settings() {
  return (
    <PagePlaceholder
      title="Settings"
      description="Personalize your name, manage data, and export your journal. Configuration UI arrives in a future phase."
      icon={<SettingsIcon className="h-7 w-7 text-accent" />}
    />
  );
}
