import { PageHeader } from "@/components/layout/page-header";
import { AnalyticsClient } from "./analytics-client";
import { loadAnalyticsAction } from "./actions";
import { BarChart3 } from "lucide-react";
import { EmptyState } from "@/components/layout/page-header";

export const metadata = { title: "Analytics" };

export default async function AnalyticsPage() {
  const result = await loadAnalyticsAction();

  return (
    <div>
      <PageHeader
        title="Analytics"
        description="Your productivity, habits, finances, and study activity at a glance."
      />
      {result.ok ? (
        <AnalyticsClient data={result.data} />
      ) : (
        <EmptyState
          icon={BarChart3}
          title="Could not load analytics"
          description={result.error}
        />
      )}
    </div>
  );
}
