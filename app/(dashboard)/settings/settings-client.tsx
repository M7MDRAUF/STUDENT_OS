"use client";
import * as React from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Check, X, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { updateSettingsAction, testAiConnectionAction } from "./actions";
import type { SettingsDto } from "@/lib/settings-dto";

type Settings = SettingsDto;

export function SettingsClient({
  initial,
  hasOpenAiKey,
}: {
  initial: Settings;
  hasOpenAiKey: boolean;
}) {
  const [s, setS] = React.useState<Settings>(initial);
  const [saving, setSaving] = React.useState(false);
  const [testing, setTesting] = React.useState(false);
  const [testResult, setTestResult] = React.useState<{ ok: boolean; message: string } | null>(null);
  const { setTheme } = useTheme();

  async function save(patch: Partial<Settings>) {
    setSaving(true);
    const next = { ...s, ...patch };
    setS(next);
    try {
      await updateSettingsAction(patch);
      toast.success("Settings saved.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  // The OpenAI key is write-only: the secret is never sent to the client, so
  // we only ever push a new value (or null to clear) and track presence locally.
  async function saveApiKey(value: string) {
    setSaving(true);
    try {
      await updateSettingsAction({ openaiApiKey: value || null });
      setS((prev) => ({ ...prev, hasCustomOpenAiKey: Boolean(value) }));
      toast.success(value ? "API key saved." : "API key cleared.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  async function test() {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await testAiConnectionAction();
      setTestResult(res);
      if (res.ok) toast.success(res.message);
      else toast.error(res.message);
    } finally {
      setTesting(false);
    }
  }

  return (
    <Tabs defaultValue="ai">
      <TabsList>
        <TabsTrigger value="ai">AI Provider</TabsTrigger>
        <TabsTrigger value="preferences">Preferences</TabsTrigger>
      </TabsList>

      <TabsContent value="ai" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Provider</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-3">
              {(["OPENAI", "OLLAMA", "DISABLED"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => save({ aiProvider: p })}
                  disabled={saving}
                  className={`rounded-xl border p-3 text-left text-sm transition hover:border-primary/60 ${s.aiProvider === p ? "border-primary bg-primary/5" : ""}`}
                >
                  <div className="font-medium">{p}</div>
                  <div className="text-xs text-muted-foreground">
                    {p === "OPENAI" && "Cloud, fast, paid"}
                    {p === "OLLAMA" && "Local, free, private"}
                    {p === "DISABLED" && "No AI features"}
                  </div>
                </button>
              ))}
            </div>

            {s.aiProvider === "OPENAI" && (
              <div className="space-y-3 pt-2">
                <div className="space-y-2">
                  <Label htmlFor="openaiModel">Model</Label>
                  <Input
                    id="openaiModel"
                    defaultValue={s.openaiModel}
                    onBlur={(e) =>
                      e.target.value !== s.openaiModel && save({ openaiModel: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="openaiApiKey">Custom OpenAI API Key</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="openaiApiKey"
                      type="password"
                      autoComplete="off"
                      placeholder={
                        s.hasCustomOpenAiKey ? "•••••••••••••• (key saved)" : "sk-proj-..."
                      }
                      onBlur={(e) => {
                        const value = e.target.value;
                        if (value) {
                          void saveApiKey(value);
                          e.target.value = "";
                        }
                      }}
                    />
                    {s.hasCustomOpenAiKey && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={saving}
                        onClick={() => void saveApiKey("")}
                      >
                        Clear
                      </Button>
                    )}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Optional. Enter your personal OpenAI API Key to override the server default. For
                    your security the saved key is never displayed again.
                  </p>
                </div>
                <div className="rounded-md border bg-muted/50 p-3 text-xs">
                  {s.hasCustomOpenAiKey ? (
                    <span className="flex items-center gap-2">
                      <Check className="h-3 w-3 text-emerald-600" /> Custom API key set (will
                      override server default).
                    </span>
                  ) : hasOpenAiKey ? (
                    <span className="flex items-center gap-2">
                      <Check className="h-3 w-3 text-emerald-600" /> API key detected in server
                      environment.
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <X className="h-3 w-3 text-destructive" /> No API key set. Enter a custom key
                      above or set <code>OPENAI_API_KEY</code> in `.env`.
                    </span>
                  )}
                </div>
              </div>
            )}

            {s.aiProvider === "OLLAMA" && (
              <div className="grid gap-3 pt-2 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="ollamaBaseUrl">Base URL</Label>
                  <Input
                    id="ollamaBaseUrl"
                    defaultValue={s.ollamaBaseUrl}
                    onBlur={(e) =>
                      e.target.value !== s.ollamaBaseUrl && save({ ollamaBaseUrl: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ollamaModel">Model</Label>
                  <Input
                    id="ollamaModel"
                    defaultValue={s.ollamaModel}
                    onBlur={(e) =>
                      e.target.value !== s.ollamaModel && save({ ollamaModel: e.target.value })
                    }
                  />
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <Button onClick={test} disabled={testing || s.aiProvider === "DISABLED"}>
                {testing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Test connection
              </Button>
              {testResult && (
                <Badge variant={testResult.ok ? "success" : "destructive"}>
                  {testResult.message}
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="preferences" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Daily planning</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="start">Start time</Label>
              <Input
                id="start"
                type="time"
                defaultValue={s.dailyPlanningStart}
                onBlur={(e) =>
                  e.target.value !== s.dailyPlanningStart &&
                  save({ dailyPlanningStart: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end">End time</Label>
              <Input
                id="end"
                type="time"
                defaultValue={s.dailyPlanningEnd}
                onBlur={(e) =>
                  e.target.value !== s.dailyPlanningEnd &&
                  save({ dailyPlanningEnd: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="break">Break every (min)</Label>
              <Input
                id="break"
                type="number"
                min={15}
                max={240}
                defaultValue={s.breakEveryMinutes}
                onBlur={(e) => {
                  const v = Number(e.target.value);
                  if (v !== s.breakEveryMinutes) save({ breakEveryMinutes: v });
                }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Appearance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-3">
              {(["light", "dark", "system"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setTheme(t);
                    save({ theme: t });
                  }}
                  className={`rounded-xl border p-3 text-sm capitalize transition hover:border-primary/60 ${s.theme === t ? "border-primary bg-primary/5" : ""}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
