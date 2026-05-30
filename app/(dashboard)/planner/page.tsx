import { PageHeader } from "@/components/layout/page-header";
import { PlannerClient } from "./planner-client";

export const metadata = { title: "AI Planner" };

export default function PlannerPage() {
  return (
    <div>
      <PageHeader
        title="AI Daily Planner"
        description="Let AI build a time-blocked schedule from your open tasks."
      />
      <PlannerClient />
    </div>
  );
}
