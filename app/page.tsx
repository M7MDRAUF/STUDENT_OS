import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Sparkles,
  BookOpen,
  CalendarCheck,
  TrendingUp,
  Lock,
  Brain,
  Wallet,
  CheckCircle2,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="border-b">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="gradient-bg flex h-8 w-8 items-center justify-center rounded-lg">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-bold">StudentOS AI</span>
          </Link>
          <nav className="flex items-center gap-2">
            <Button asChild variant="ghost">
              <Link href="/sign-in">Sign in</Link>
            </Button>
            <Button asChild>
              <Link href="/sign-up">Get started</Link>
            </Button>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="container py-20 text-center">
        <div className="mx-auto max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
            <Brain className="h-3 w-3" /> OpenAI + Ollama local AI
          </div>
          <h1 className="text-balance text-5xl font-bold tracking-tight sm:text-6xl">
            Your <span className="gradient-text">AI-powered</span> operating system for student
            life.
          </h1>
          <p className="mt-6 text-balance text-lg text-muted-foreground">
            Plan your day, study smarter, track habits, manage money, and get weekly AI insights —
            powered by OpenAI or kept fully private with local Ollama.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link href="/sign-up">Create free account</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/sign-in">Sign in</Link>
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Demo login: <span className="font-mono">demo@studentos.ai</span> /{" "}
            <span className="font-mono">password123</span>
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="container pb-20">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title}>
              <CardHeader>
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <f.icon className="h-5 w-5" />
                </div>
                <CardTitle>{f.title}</CardTitle>
                <CardDescription>{f.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      {/* Privacy / AI providers */}
      <section className="container pb-20">
        <Card className="overflow-hidden">
          <CardContent className="grid gap-8 p-8 md:grid-cols-2 md:p-12">
            <div>
              <Lock className="mb-3 h-8 w-8 text-primary" />
              <h2 className="text-3xl font-bold">Cloud or local. Your choice.</h2>
              <p className="mt-3 text-muted-foreground">
                Use OpenAI for top quality, or switch to local Ollama and keep every note, task, and
                AI generation on your own machine.
              </p>
            </div>
            <ul className="space-y-3">
              {[
                "Server-side AI calls only — no API keys in the browser",
                "Switch providers anytime in Settings",
                "Local Ollama mode never calls OpenAI",
                "Disabled mode lets you use the app AI-free",
              ].map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" />
                  <span className="text-sm">{t}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>

      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        Built with Next.js, TypeScript, Prisma, Tailwind, shadcn/ui, OpenAI + Ollama.
      </footer>
    </div>
  );
}

const features = [
  {
    icon: CalendarCheck,
    title: "AI Daily Planner",
    desc: "Generate realistic schedules from your tasks, deadlines, and energy level.",
  },
  {
    icon: BookOpen,
    title: "Smart Study Notes",
    desc: "AI-summarized notes, auto-generated flashcards, and practice quizzes.",
  },
  {
    icon: TrendingUp,
    title: "Productivity Score",
    desc: "A single number that tracks tasks, habits, study, and finances.",
  },
  {
    icon: Brain,
    title: "Weekly AI Coach",
    desc: "An honest weekly review of wins, weak spots, and next-week focus.",
  },
  {
    icon: Wallet,
    title: "Student Finance",
    desc: "Track expenses, set budgets, and get AI insights into your spending.",
  },
  {
    icon: Sparkles,
    title: "Beautiful Dashboard",
    desc: "Dark mode, responsive, and built for daily use.",
  },
];
