import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { getQuizAction } from "../actions";
import { QuizClient } from "./quiz-client";
import { ErrorBoundary } from "@/components/ui/error-boundary";

export const metadata = { title: "Quiz" };

export default async function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const quiz = await getQuizAction(id);
    return (
      <div>
        <PageHeader title={quiz.title} description={`${quiz.questions.length} questions`} />
        <ErrorBoundary>
          <QuizClient
            quizId={quiz.id}
            questions={quiz.questions.map((q) => ({
              id: q.id,
              type: q.type,
              prompt: q.prompt,
              options: q.options,
              explanation: q.explanation,
            }))}
          />
        </ErrorBoundary>
      </div>
    );
  } catch {
    notFound();
  }
}
