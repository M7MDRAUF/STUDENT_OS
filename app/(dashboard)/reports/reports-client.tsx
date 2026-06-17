"use client";
import * as React from "react";
import { marked } from "marked";
import DOMPurify from "isomorphic-dompurify";
import { Sparkles, Loader2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/layout/page-header";
import { generateWeeklyReportAction } from "./actions";

type Report = { id: string; weekStart: Date; weekEnd: Date; markdown: string };

export function ReportsClient({ initialReports }: { initialReports: Report[] }) {
  const [reports, setReports] = React.useState<Report[]>(initialReports);
  const [active, setActive] = React.useState<Report | null>(initialReports[0] ?? null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    const res = await generateWeeklyReportAction();
    setLoading(false);
    if (res.ok) {
      const md =
        `# Weekly Report (${res.data.weekStart.slice(0, 10)} - ${res.data.weekEnd.slice(0, 10)})\n\n` +
        `${res.data.report.summary}\n\n` +
        `## Wins\n${res.data.report.wins.map((w) => `- ${w}`).join("\n")}\n\n` +
        `## Weak Spots\n${res.data.report.weakSpots.map((w) => `- ${w}`).join("\n")}\n\n` +
        `## Recommendations\n${res.data.report.recommendations.map((w) => `- ${w}`).join("\n")}\n`;
      const fresh: Report = {
        id: res.data.reportId,
        weekStart: new Date(res.data.weekStart),
        weekEnd: new Date(res.data.weekEnd),
        markdown: md,
      };
      setReports((p) => [fresh, ...p]);
      setActive(fresh);
    } else {
      setError(res.error.message);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={generate} disabled={loading}>
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          Generate this week&apos;s report
        </Button>
      </div>

      {error && (
        <Card className="border-destructive/40">
          <CardContent className="p-4 text-sm text-destructive">{error}</CardContent>
        </Card>
      )}

      {reports.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No reports yet"
          description="Generate your first weekly reflection to see patterns and recommendations."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-muted-foreground">Past reports</h3>
            {reports.map((r) => (
              <button
                key={r.id}
                onClick={() => setActive(r)}
                className={`w-full rounded-xl border p-3 text-left text-sm transition hover:border-primary/50 ${active?.id === r.id ? "border-primary bg-primary/5" : ""}`}
              >
                <div className="font-medium">{new Date(r.weekStart).toLocaleDateString()}</div>
                <div className="text-xs text-muted-foreground">
                  to {new Date(r.weekEnd).toLocaleDateString()}
                </div>
              </button>
            ))}
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center gap-2 pb-2">
              <CardTitle className="text-base">Report</CardTitle>
              <Badge variant="violet">AI</Badge>
            </CardHeader>
            <CardContent>
              {active ? (
                <div
                  className="prose prose-sm dark:prose-invert max-w-none"
                  dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(
                      marked.parse(active.markdown, { async: false }) as string,
                    ),
                  }}
                />
              ) : (
                <p className="text-sm text-muted-foreground">Select a report to view.</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
