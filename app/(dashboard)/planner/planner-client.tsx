"use client";
import * as React from "react";
import { Sparkles, Loader2, Coffee, BookOpen, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { generatePlanAction } from "./actions";
import type { PlanOutput } from "@/lib/ai/schemas";

export function PlannerClient() {
  const [date, setDate] = React.useState(() => new Date().toISOString().slice(0, 10));
  const [focusBlocks, setFocusBlocks] = React.useState(2);
  const [includeHabits, setIncludeHabits] = React.useState(true);
  const [instruction, setInstruction] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [plan, setPlan] = React.useState<PlanOutput | null>(null);
  const [error, setError] = React.useState<{ code: string; message: string } | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    const res = await generatePlanAction({
      date,
      focusBlocks,
      includeHabits,
      userInstruction: instruction || undefined,
    });
    setLoading(false);
    if (res.ok) setPlan(res.data.plan);
    else setError(res.error);
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="text-base">Plan settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="blocks">Focus blocks</Label>
            <Input
              id="blocks"
              type="number"
              min={1}
              max={4}
              value={focusBlocks}
              onChange={(e) => setFocusBlocks(Number(e.target.value))}
            />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="habits"
              checked={includeHabits}
              onCheckedChange={(v) => setIncludeHabits(!!v)}
            />
            <Label htmlFor="habits" className="cursor-pointer">
              Include habits
            </Label>
          </div>
          <div className="space-y-2">
            <Label htmlFor="instruction">Extra instruction (optional)</Label>
            <Input
              id="instruction"
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="e.g. Exam tomorrow, prioritize math"
            />
          </div>
          <Button onClick={generate} disabled={loading} className="w-full">
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Generate plan
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {error && (
          <Card className="border-destructive/40">
            <CardContent className="space-y-2 p-4 text-sm">
              <div className="font-medium text-destructive">AI request failed</div>
              <div className="text-muted-foreground">{error.message}</div>
              {(error.code === "OLLAMA_OFFLINE" || error.code === "OLLAMA_MODEL_MISSING") && (
                <div className="rounded-md bg-muted p-3 text-xs">
                  Tip: Make sure Ollama is running locally and you have pulled the model:{" "}
                  <code className="font-mono">ollama pull llama3.1</code>
                </div>
              )}
              {(error.code === "DISABLED" || error.code === "MISSING_KEY") && (
                <div className="rounded-md bg-muted p-3 text-xs">
                  Tip: Enable an AI provider and make sure you configure keys/settings in Settings.
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {loading && (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        )}

        {plan && !loading && (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center gap-2 pb-2">
                <CardTitle className="text-base">Overview</CardTitle>
                <Badge variant="violet">AI</Badge>
              </CardHeader>
              <CardContent className="text-sm">{plan.overview || "Plan generated."}</CardContent>
            </Card>

            <div className="space-y-2">
              {plan.schedule.map((b, i) => {
                const icon = b.type === "BREAK" ? Coffee : b.type === "REVIEW" ? BookOpen : Clock;
                const Icon = icon;
                const tone =
                  b.type === "BREAK"
                    ? "border-amber-500/40 bg-amber-500/5"
                    : b.type === "REVIEW"
                      ? "border-blue-500/40 bg-blue-500/5"
                      : "border-primary/30 bg-primary/5";
                return (
                  <Card key={i} className={tone}>
                    <CardContent className="flex items-start gap-3 p-3 text-sm">
                      <div className="w-24 shrink-0 font-mono text-xs text-muted-foreground">
                        {b.start} – {b.end}
                      </div>
                      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="font-medium">{b.title}</div>
                        {b.reason && (
                          <div className="text-xs text-muted-foreground">{b.reason}</div>
                        )}
                      </div>
                      <Badge variant="outline" className="shrink-0">
                        {b.type}
                      </Badge>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {plan.tips.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Tips</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                    {plan.tips.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {plan.risks.length > 0 && (
              <Card className="border-amber-500/40">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Risks</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                    {plan.risks.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </>
        )}

        {!plan && !loading && !error && (
          <Card>
            <CardContent className="p-8 text-center text-sm text-muted-foreground">
              Set your preferences and click <strong>Generate plan</strong> to get an AI-built
              schedule.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
