import Link from "next/link";
import { HelpCircle } from "lucide-react";
import { PageHeader, EmptyState } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { listQuizzesAction } from "./actions";

export const metadata = { title: "Quizzes" };

export default async function QuizzesPage() {
  const quizzes = await listQuizzesAction();
  return (
    <div>
      <PageHeader title="Quizzes" description="Test recall on your notes." />
      {quizzes.length === 0 ? (
        <EmptyState
          icon={HelpCircle}
          title="No quizzes yet"
          description="Generate a quiz from any note using the AI toolbar."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((q) => (
            <Link key={q.id} href={`/quizzes/${q.id}`}>
              <Card className="h-full transition hover:border-primary/50 hover:shadow-md">
                <CardContent className="space-y-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="line-clamp-2 font-semibold">{q.title}</h3>
                    <Badge variant="violet">AI</Badge>
                  </div>
                  {q.note && (
                    <p className="line-clamp-1 text-xs text-muted-foreground">
                      From: {q.note.title}
                    </p>
                  )}
                  <div className="flex gap-3 text-xs text-muted-foreground">
                    <span>{q._count.questions} questions</span>
                    <span>{q._count.attempts} attempts</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
