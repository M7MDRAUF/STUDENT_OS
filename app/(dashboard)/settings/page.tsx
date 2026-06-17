import { PageHeader } from "@/components/layout/page-header";
import { getSettingsAction } from "./actions";
import { SettingsClient } from "./settings-client";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const settings = await getSettingsAction();
  const hasOpenAiKey = Boolean(process.env.OPENAI_API_KEY);
  return (
    <div>
      <PageHeader title="Settings" description="Configure AI providers and preferences." />
      <SettingsClient
        initial={{
          aiProvider: settings.aiProvider as "OPENAI" | "OLLAMA" | "DISABLED",
          openaiModel: settings.openaiModel,
          openaiApiKey: settings.openaiApiKey,
          ollamaBaseUrl: settings.ollamaBaseUrl,
          ollamaModel: settings.ollamaModel,
          dailyPlanningStart: settings.dailyPlanningStart,
          dailyPlanningEnd: settings.dailyPlanningEnd,
          breakEveryMinutes: settings.breakEveryMinutes,
          theme: settings.theme as "system" | "light" | "dark",
        }}
        hasOpenAiKey={hasOpenAiKey}
      />
    </div>
  );
}
