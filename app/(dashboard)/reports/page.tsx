import { PageHeader } from "@/components/layout/page-header";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { ReportsClient } from "./reports-client";
import { ErrorBoundary } from "@/components/ui/error-boundary";

export const metadata = { title: "Reports" };

export default async function ReportsPage() {
  const userId = await requireUserId();
  const reports = await prisma.aiReport.findMany({
    where: { userId },
    orderBy: { weekStart: "desc" },
    take: 20,
    select: { id: true, weekStart: true, weekEnd: true, markdown: true, createdAt: true },
  });
  return (
    <div>
      <PageHeader
        title="Weekly Reports"
        description="AI-generated reflection on your past week's productivity, habits, and finances."
      />
      <ErrorBoundary>
        <ReportsClient
          initialReports={reports.map((r) => ({
            id: r.id,
            weekStart: r.weekStart,
            weekEnd: r.weekEnd,
            markdown: r.markdown ?? "",
          }))}
        />
      </ErrorBoundary>
    </div>
  );
}
