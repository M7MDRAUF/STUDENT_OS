import { PageHeader } from "@/components/layout/page-header";
import { getSettingsAction } from "./actions";
import { SettingsClient } from "./settings-client";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  // getSettingsAction returns a client-safe DTO (no openaiApiKey).
  const settings = await getSettingsAction();
  const hasOpenAiKey = Boolean(process.env.OPENAI_API_KEY);
  return (
    <div>
      <PageHeader title="Settings" description="Configure AI providers and preferences." />
      <SettingsClient initial={settings} hasOpenAiKey={hasOpenAiKey} />
    </div>
  );
}
