"use client";
import * as React from "react";
import { toast } from "sonner";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { submitQuizAttemptAction } from "../actions";

type Question = {
  id: string;
  type: string;
  prompt: string;
  options: string[];
  explanation: string | null;
};

type Result = {
  score: number;
  correct: number;
  total: number;
  details: Array<{ questionId: string; given: string; correct: string; isCorrect: boolean }>;
};

export function QuizClient({ quizId, questions }: { quizId: string; questions: Question[] }) {
  const [idx, setIdx] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [result, setResult] = React.useState<Result | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const q = questions[idx];

  function setAnswer(value: string) {
    setAnswers((p) => ({ ...p, [q.id]: value }));
  }

  async function submit() {
    setSubmitting(true);
    try {
      const res = await submitQuizAttemptAction(quizId, { answers });
      setResult(res);
    } catch {
      toast.error("Could not submit.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="space-y-4">
        <Card>
          <CardContent className="space-y-2 p-6 text-center">
            <div className="text-5xl font-bold">{result.score}%</div>
            <p className="text-sm text-muted-foreground">
              {result.correct} of {result.total} correct
            </p>
          </CardContent>
        </Card>
        <div className="space-y-3">
          {questions.map((q, i) => {
            const d = result.details.find((x) => x.questionId === q.id);
            return (
              <Card key={q.id}>
                <CardContent className="space-y-2 p-4 text-sm">
                  <div className="flex items-start gap-2">
                    {d?.isCorrect ? (
                      <Check className="mt-0.5 h-4 w-4 text-emerald-600" />
                    ) : (
                      <X className="mt-0.5 h-4 w-4 text-red-600" />
                    )}
                    <div className="flex-1">
                      <div className="font-medium">
                        {i + 1}. {q.prompt}
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        Your answer:{" "}
                        <span className={d?.isCorrect ? "text-emerald-600" : "text-red-600"}>
                          {d?.given || "(no answer)"}
                        </span>
                      </div>
                      {!d?.isCorrect && (
                        <div className="text-xs">
                          Correct: <span className="font-medium">{d?.correct}</span>
                        </div>
                      )}
                      {q.explanation && (
                        <div className="mt-2 rounded-md bg-muted p-2 text-xs">{q.explanation}</div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>
            Question {idx + 1} of {questions.length}
          </span>
          <Badge variant="violet">AI</Badge>
        </div>
        <Progress value={((idx + 1) / questions.length) * 100} />
      </div>

      <Card>
        <CardContent className="space-y-4 p-6">
          <h2 className="text-lg font-medium">{q.prompt}</h2>
          {q.type === "multiple_choice" || q.type === "true_false" ? (
            <div className="space-y-2">
              {(q.options.length ? q.options : ["True", "False"]).map((opt) => {
                const selected = answers[q.id] === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => setAnswer(opt)}
                    className={cn(
                      "block w-full rounded-md border p-3 text-left text-sm transition hover:border-primary/60",
                      selected && "border-primary bg-primary/5",
                    )}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          ) : (
            <Input
              value={answers[q.id] ?? ""}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Your answer..."
            />
          )}
        </CardContent>
      </Card>

      <div className="flex justify-between gap-2">
        <Button variant="outline" disabled={idx === 0} onClick={() => setIdx((i) => i - 1)}>
          Previous
        </Button>
        {idx < questions.length - 1 ? (
          <Button onClick={() => setIdx((i) => i + 1)}>Next</Button>
        ) : (
          <Button onClick={submit} disabled={submitting}>
            {submitting ? "Submitting..." : "Submit quiz"}
          </Button>
        )}
      </div>
    </div>
  );
}
