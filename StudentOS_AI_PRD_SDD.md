# StudentOS AI — Ultra Expert PRD + SDD

> **Document type:** Combined Product Requirements Document (PRD) + Software Design Document (SDD)  
> **Target builder:** Claude Code / AI coding agent / senior full-stack engineer  
> **App name:** StudentOS AI  
> **Version:** 1.0.0  
> **Status:** Implementation-ready specification  
> **Primary goal:** Build a production-grade AI-powered student life dashboard that works with both OpenAI API and local Ollama models.

---

## 0. How To Use This Document With Claude Code

This file is intentionally written as an implementation-ready specification. Give this entire file to Claude Code and instruct it to:

1. Read the whole document before coding.
2. Build the app exactly according to the architecture and acceptance criteria.
3. Generate small, incremental commits.
4. Run linting, type checks, tests, and database migrations after each major milestone.
5. Never hardcode secrets.
6. Support both OpenAI and Ollama as AI providers through a unified provider abstraction.
7. Prioritize a working MVP first, then enhance with polish.

Recommended Claude Code starter prompt:

```txt
You are building StudentOS AI from this PRD+SDD. Read the full document first. Then implement the app using Next.js, TypeScript, Tailwind CSS, shadcn/ui, PostgreSQL, Prisma, NextAuth/Auth.js, Recharts, Zod, and a unified AI provider layer supporting OpenAI and Ollama. Work milestone by milestone. After each milestone, run tests/typecheck/lint and fix issues. Do not skip acceptance criteria. Generate clean production-grade code.
```

---

## 1. Executive Summary

StudentOS AI is an AI-powered operating system for students. It combines productivity planning, study support, habit tracking, finance tracking, analytics, and AI-generated insights into one polished dashboard.

The application must support two AI modes:

1. **Cloud AI:** OpenAI API.
2. **Local AI:** Ollama running locally on the user's machine or private server.

The AI provider must be configurable at runtime or through settings so users can switch between providers without changing app code.

The product should feel like a premium student productivity dashboard, not a generic CRUD app.

---

## 2. Product Vision

### 2.1 Vision Statement

Create the most useful AI dashboard for students to manage academic work, productivity, money, habits, and self-improvement from one intelligent workspace.

### 2.2 Product Promise

StudentOS AI helps students answer:

- What should I work on today?
- What is my most urgent task?
- How should I study for an exam?
- Am I consistent with my habits?
- Where is my money going?
- What patterns are affecting my productivity?
- What should I improve next week?

### 2.3 Differentiation

Unlike normal task managers, StudentOS AI combines:

- AI-generated daily plans.
- AI study note summarization.
- AI flashcard generation.
- AI quiz generation.
- Weekly AI performance review.
- Finance health analysis.
- Habit streak analytics.
- Unified AI provider abstraction for OpenAI and Ollama.
- Local-first privacy option through Ollama.

---

## 3. Target Users

### 3.1 Primary Persona: University Student

**Name:** Adam  
**Age:** 18–25  
**Goals:** Better grades, less stress, better time management.  
**Pain points:** Too many tasks, poor planning, procrastination, unclear priorities.  
**Needs:** Simple daily plan, study assistant, habit tracking, progress visibility.

### 3.2 Secondary Persona: Self-Learner

**Name:** Sara  
**Age:** 16–35  
**Goals:** Learn coding, languages, certifications, or online courses.  
**Pain points:** No structure, inconsistent learning, hard to measure progress.  
**Needs:** Roadmaps, reminders, flashcards, accountability.

### 3.3 Tertiary Persona: Privacy-Conscious User

**Name:** Omar  
**Age:** 20–40  
**Goals:** Use AI without sending private notes to cloud providers.  
**Pain points:** Privacy concerns, API costs, dependence on external services.  
**Needs:** Local AI through Ollama, transparent AI settings, data ownership.

---

## 4. Product Scope

### 4.1 MVP Scope

MVP must include:

- Authentication.
- Dashboard home.
- Task management.
- Habit tracking.
- Study notes.
- AI summarizer.
- AI flashcard generator.
- AI daily planner.
- Finance tracker.
- Analytics charts.
- Settings page for AI provider selection.
- OpenAI integration.
- Ollama integration.
- PostgreSQL database.
- Responsive UI.
- Dark mode.

### 4.2 V1 Scope

V1 should add:

- Weekly AI report.
- Quiz generator.
- Calendar view.
- Task priority scoring.
- Habit streak badges.
- Export reports as Markdown.
- Better onboarding.
- Error observability.

### 4.3 Future Scope

Future features:

- Mobile app.
- Push notifications.
- Google Calendar sync.
- Canvas/LMS integration.
- Pomodoro timer.
- Collaborative study rooms.
- Voice notes.
- Document upload.
- RAG over notes.
- Browser extension.

### 4.4 Explicit Non-Goals For MVP

Do not include in MVP:

- Complex social features.
- Real payment processing.
- Enterprise multi-tenancy.
- Native mobile app.
- Full document OCR pipeline.
- Advanced RAG vector database unless optional.

---

## 5. Core Product Modules

The app contains these modules:

1. Auth and user profile.
2. Dashboard overview.
3. Tasks.
4. AI planner.
5. Study notes.
6. Flashcards.
7. Quizzes.
8. Habits.
9. Finance.
10. Analytics.
11. AI reports.
12. Settings.
13. AI provider layer.

---

## 6. Functional Requirements

### 6.1 Authentication

#### Description

Users must create accounts, sign in, and access private data securely.

#### Requirements

- Support email/password authentication.
- Optional support for OAuth providers if easy to add.
- Store user sessions securely.
- Protect all app routes under `/app` or dashboard layout.
- Redirect unauthenticated users to sign in.
- Allow sign out.

#### Acceptance Criteria

- A new user can register.
- A registered user can log in.
- A logged-in user can access dashboard.
- A logged-out user cannot access dashboard.
- User A cannot access User B data.

---

### 6.2 Dashboard Overview

#### Description

The dashboard is the main control center.

#### Requirements

Dashboard must show:

- Today's AI-generated plan summary.
- Today's tasks.
- Overdue tasks.
- Habit streak summary.
- Finance month spending.
- Productivity score.
- Quick actions.
- Recent study notes.
- Weekly task completion chart.

#### Acceptance Criteria

- Dashboard loads in under 2 seconds on local development with seeded data.
- Empty state appears if no data exists.
- Quick actions navigate to correct pages.
- Charts do not break with empty data.

---

### 6.3 Task Management

#### Description

Users can create, organize, complete, and prioritize tasks.

#### Entity Fields

Task fields:

- id
- userId
- title
- description
- status
- priority
- dueDate
- estimatedMinutes
- actualMinutes
- course
- tags
- energyLevel
- createdAt
- updatedAt
- completedAt

#### Requirements

- Create task.
- Edit task.
- Delete task.
- Mark complete.
- Mark incomplete.
- Filter by status.
- Filter by priority.
- Filter by course.
- Search by title.
- Sort by due date.
- Sort by priority.
- Show overdue tasks.
- Show task count by status.

#### Status Values

- TODO
- IN_PROGRESS
- DONE
- ARCHIVED

#### Priority Values

- LOW
- MEDIUM
- HIGH
- URGENT

#### Energy Values

- LOW
- MEDIUM
- HIGH

#### Acceptance Criteria

- Creating a task stores it in database.
- Updating a task persists changes.
- Completing task sets completedAt.
- Overdue tasks are visually highlighted.
- Filters combine correctly.

---

### 6.4 AI Daily Planner

#### Description

The AI planner generates an optimized schedule for the day based on tasks, due dates, available hours, habits, and study goals.

#### Inputs

- User tasks.
- Due dates.
- Estimated durations.
- Priorities.
- Available start time.
- Available end time.
- Break preference.
- Energy level.
- Optional user instruction.

#### Output

Structured JSON with:

- overview
- schedule blocks
- reasoning
- risk warnings
- recommended focus task
- suggested breaks

#### Requirements

- Use unified AI provider.
- Validate AI output with Zod.
- If AI returns invalid JSON, retry once with stricter prompt.
- If still invalid, show graceful fallback plan.
- Store generated plan in database.
- Allow regenerating plan.
- Allow copying plan to clipboard.

#### Acceptance Criteria

- Planner works with OpenAI.
- Planner works with Ollama.
- Planner handles no tasks.
- Planner handles AI provider failure.
- Planner output is deterministic enough for UI rendering.

---

### 6.5 Study Notes

#### Description

Users can create study notes and use AI to summarize, transform, and generate learning assets.

#### Fields

- id
- userId
- title
- course
- contentMarkdown
- summary
- tags
- createdAt
- updatedAt

#### Requirements

- Create note.
- Edit note.
- Delete note.
- Markdown editor.
- Markdown preview.
- AI summarize note.
- AI extract key concepts.
- AI generate flashcards.
- AI generate quiz.

#### Acceptance Criteria

- Notes save correctly.
- Markdown renders safely.
- Summaries are stored.
- AI functions do not overwrite original content without user action.

---

### 6.6 Flashcards

#### Description

Flashcards help users memorize note content.

#### Fields

- id
- userId
- noteId
- front
- back
- difficulty
- lastReviewedAt
- nextReviewAt
- reviewCount
- createdAt
- updatedAt

#### Requirements

- Create manually.
- Generate from notes using AI.
- Edit card.
- Delete card.
- Review card.
- Rate review: AGAIN, HARD, GOOD, EASY.
- Update nextReviewAt based on simple spaced repetition.

#### Acceptance Criteria

- Generated flashcards are valid question-answer pairs.
- Review updates scheduling fields.
- Cards are associated with correct note and user.

---

### 6.7 Quiz Generator

#### Description

The quiz generator creates practice questions from notes.

#### Question Types

- Multiple choice.
- True/false.
- Short answer.

#### Requirements

- Generate quiz from selected note.
- Validate JSON structure.
- Render quiz interactively.
- Score user answers.
- Show explanations.
- Store quiz attempt.

#### Acceptance Criteria

- Quiz questions match note content.
- Multiple choice has one correct answer.
- Scoring works.
- Explanations display after submission.

---

### 6.8 Habit Tracker

#### Description

Users can track daily habits and streaks.

#### Fields

Habit:

- id
- userId
- name
- description
- frequency
- targetCount
- color
- icon
- createdAt
- updatedAt

HabitLog:

- id
- habitId
- userId
- date
- count
- completed
- note

#### Requirements

- Create habit.
- Edit habit.
- Delete habit.
- Log habit completion.
- View weekly habit grid.
- Show current streak.
- Show longest streak.
- Show completion rate.

#### Acceptance Criteria

- Habit can be checked for today.
- Streak calculation handles missed days.
- Duplicate logs for same day are prevented.

---

### 6.9 Finance Tracker

#### Description

Simple student budget tracker.

#### Fields

Transaction:

- id
- userId
- type
- amount
- category
- description
- date
- createdAt
- updatedAt

Budget:

- id
- userId
- category
- monthlyLimit
- createdAt
- updatedAt

#### Transaction Types

- INCOME
- EXPENSE

#### Requirements

- Add income.
- Add expense.
- Edit transaction.
- Delete transaction.
- Monthly spending chart.
- Spending by category chart.
- Budget warning.
- AI finance insight.

#### Acceptance Criteria

- Monthly totals are correct.
- Categories aggregate correctly.
- Budget warning appears when spending exceeds 80% and 100%.

---

### 6.10 Analytics

#### Description

Analytics give users a high-level understanding of productivity and behavior.

#### Metrics

- Task completion rate.
- Tasks completed per day.
- Average task duration.
- Habit completion rate.
- Current habit streaks.
- Monthly expenses.
- Expense by category.
- Study notes created.
- Flashcards reviewed.
- Productivity score.

#### Productivity Score Formula

For MVP:

```txt
score = round(
  taskCompletionRate * 0.40 +
  habitCompletionRate * 0.25 +
  studyActivityScore * 0.20 +
  financeHealthScore * 0.15
)
```

Each component must be normalized to 0–100.

#### Acceptance Criteria

- Score never goes below 0 or above 100.
- Empty data returns neutral or zero state clearly.
- Charts render with accessible labels.

---

### 6.11 Weekly AI Report

#### Description

AI generates a weekly performance review.

#### Inputs

- Completed tasks.
- Missed tasks.
- Habits.
- Finance data.
- Study notes.
- Flashcard reviews.

#### Output

- Executive summary.
- Wins.
- Weak spots.
- Patterns.
- Recommendations.
- Next week focus.

#### Requirements

- Use structured JSON output.
- Store report.
- Allow export as Markdown.
- Allow regeneration.

#### Acceptance Criteria

- Report uses actual user data.
- Report never fabricates specific facts not present in data.
- Report handles sparse data.

---

## 7. Non-Functional Requirements

### 7.1 Performance

- Dashboard should render in under 2 seconds locally with seeded data.
- API endpoints should respond under 500ms excluding AI calls.
- AI calls may take longer, especially Ollama.
- Use loading states for all async actions.
- Avoid unnecessary client-side waterfalls.

### 7.2 Security

- Never expose API keys to client.
- AI provider calls must run server-side.
- Validate all input with Zod.
- Enforce authorization on every database query.
- Use CSRF/session protection from auth library.
- Rate limit AI endpoints.
- Sanitize rendered Markdown.

### 7.3 Privacy

- User data is private by default.
- Local Ollama mode should not send note/task content to OpenAI.
- Clearly show active AI provider.
- Allow users to disable AI features.

### 7.4 Accessibility

- Keyboard navigation required.
- Use semantic HTML.
- Use proper labels.
- Ensure charts include text summaries.
- Respect reduced motion.
- Maintain color contrast.

### 7.5 Reliability

- AI failures must not crash the app.
- Database errors should show friendly messages.
- Use optimistic UI only where safe.
- Implement retries for invalid AI JSON.

### 7.6 Maintainability

- TypeScript strict mode.
- Clear module boundaries.
- Server actions or API routes organized by domain.
- Reusable UI components.
- Tests for critical logic.

---

## 8. Recommended Tech Stack

### 8.1 Frontend

- Next.js App Router.
- React.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.
- lucide-react.
- Recharts.
- Framer Motion.
- React Hook Form.
- Zod.

### 8.2 Backend

- Next.js route handlers / server actions.
- Prisma ORM.
- PostgreSQL.
- Auth.js / NextAuth.
- Zod validation.

### 8.3 AI

- OpenAI API.
- Ollama HTTP API.
- Unified provider interface.
- Structured JSON prompts.
- Zod schema validation.

### 8.4 Testing

- Vitest for unit tests.
- React Testing Library for component tests.
- Playwright for E2E tests.

### 8.5 Tooling

- ESLint.
- Prettier.
- Husky optional.
- Docker Compose for local PostgreSQL optional.

---

## 9. High-Level Architecture

```txt
+-----------------------------+
|         Browser UI          |
| Next.js + React + Tailwind  |
+-------------+---------------+
              |
              v
+-----------------------------+
|   Next.js Server Layer      |
| Server Actions / API Routes |
+-------------+---------------+
              |
      +-------+--------+
      |                |
      v                v
+------------+   +----------------+
| PostgreSQL |   | AI Provider    |
| Prisma ORM |   | OpenAI/Ollama  |
+------------+   +----------------+
```

---

## 10. Application Routes

### 10.1 Public Routes

```txt
/                  Landing page
/sign-in           Sign in
/sign-up           Sign up
```

### 10.2 Protected Routes

```txt
/dashboard         Main dashboard
/tasks             Task manager
/planner           AI daily planner
/notes             Study notes list
/notes/new         New note
/notes/[id]        Note detail/editor
/flashcards        Flashcard review
/quizzes           Quiz list
/habits            Habit tracker
/finance           Finance tracker
/analytics         Analytics dashboard
/reports           Weekly AI reports
/settings          User and AI settings
```

---

## 11. UI/UX Design System

### 11.1 Design Direction

The app should feel:

- Clean.
- Futuristic.
- Student-friendly.
- Calm.
- Premium.
- Fast.
- Data-rich but not overwhelming.

### 11.2 Layout

Use a persistent app shell:

- Left sidebar on desktop.
- Bottom navigation or drawer on mobile.
- Top bar with search, AI provider badge, theme toggle, user menu.
- Main content area with responsive cards.

### 11.3 Visual Style

- Rounded corners: `rounded-2xl`.
- Cards: subtle border, soft shadow.
- Spacing: generous padding.
- Typography: clear hierarchy.
- Dark mode: first-class support.
- Accent gradient: blue/violet/cyan.

### 11.4 Sidebar Items

- Dashboard
- Tasks
- Planner
- Notes
- Flashcards
- Habits
- Finance
- Analytics
- Reports
- Settings

### 11.5 Dashboard Card Design

Each dashboard card should include:

- Icon.
- Title.
- Primary metric.
- Secondary text.
- Optional trend indicator.
- Action button.

### 11.6 Empty States

Every module needs a helpful empty state:

- Illustration/icon.
- Clear message.
- One primary action.
- Optional secondary action.

Example:

```txt
No tasks yet.
Create your first task and let AI build your daily plan.
[Create Task]
```

### 11.7 Loading States

- Use skeleton cards for page data.
- Use button spinners for form submit.
- Use progress or animated message for AI calls.

### 11.8 Error States

- Show friendly error messages.
- Never expose stack traces.
- Include retry button for AI failures.

### 11.9 AI Provider Badge

Top bar should show:

```txt
AI: OpenAI
```

or

```txt
AI: Ollama Local
```

Badge color:

- OpenAI: green/emerald.
- Ollama: purple/violet.
- Disabled/error: red/gray.

---

## 12. Database Design

### 12.1 Prisma Models Overview

Required models:

- User
- Account
- Session
- VerificationToken
- UserSettings
- Task
- StudyNote
- Flashcard
- Quiz
- QuizQuestion
- QuizAttempt
- Habit
- HabitLog
- Transaction
- Budget
- AiPlan
- AiReport
- AiUsageLog

### 12.2 Prisma Schema Draft

Claude Code should implement a Prisma schema equivalent to this structure.

```prisma
model User {
  id            String   @id @default(cuid())
  name          String?
  email         String   @unique
  emailVerified DateTime?
  image         String?
  passwordHash  String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  settings      UserSettings?
  tasks         Task[]
  notes         StudyNote[]
  flashcards    Flashcard[]
  quizzes       Quiz[]
  habits        Habit[]
  habitLogs     HabitLog[]
  transactions  Transaction[]
  budgets       Budget[]
  aiPlans       AiPlan[]
  aiReports     AiReport[]
  aiUsageLogs   AiUsageLog[]
}

model UserSettings {
  id                    String   @id @default(cuid())
  userId                String   @unique
  aiProvider            AiProvider @default(OPENAI)
  openaiModel           String   @default("gpt-4o-mini")
  ollamaBaseUrl         String   @default("http://localhost:11434")
  ollamaModel           String   @default("llama3.1")
  dailyPlanningStart    String   @default("09:00")
  dailyPlanningEnd      String   @default("18:00")
  breakEveryMinutes     Int      @default(90)
  theme                 String   @default("system")
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt

  user                  User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

enum AiProvider {
  OPENAI
  OLLAMA
  DISABLED
}

enum TaskStatus {
  TODO
  IN_PROGRESS
  DONE
  ARCHIVED
}

enum TaskPriority {
  LOW
  MEDIUM
  HIGH
  URGENT
}

enum EnergyLevel {
  LOW
  MEDIUM
  HIGH
}

model Task {
  id               String       @id @default(cuid())
  userId           String
  title            String
  description      String?
  status           TaskStatus   @default(TODO)
  priority         TaskPriority @default(MEDIUM)
  dueDate          DateTime?
  estimatedMinutes Int?
  actualMinutes    Int?
  course           String?
  tags             String[]
  energyLevel      EnergyLevel  @default(MEDIUM)
  completedAt      DateTime?
  createdAt        DateTime     @default(now())
  updatedAt        DateTime     @updatedAt

  user             User         @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, status])
  @@index([userId, dueDate])
}

model StudyNote {
  id              String   @id @default(cuid())
  userId          String
  title           String
  course          String?
  contentMarkdown String
  summary         String?
  tags            String[]
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  flashcards      Flashcard[]
  quizzes         Quiz[]

  @@index([userId, course])
}

model Flashcard {
  id             String   @id @default(cuid())
  userId         String
  noteId         String?
  front          String
  back           String
  difficulty     Int      @default(0)
  lastReviewedAt DateTime?
  nextReviewAt   DateTime?
  reviewCount    Int      @default(0)
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  user           User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  note           StudyNote? @relation(fields: [noteId], references: [id], onDelete: SetNull)

  @@index([userId, nextReviewAt])
}

model Quiz {
  id          String   @id @default(cuid())
  userId      String
  noteId      String?
  title       String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  note        StudyNote? @relation(fields: [noteId], references: [id], onDelete: SetNull)
  questions   QuizQuestion[]
  attempts    QuizAttempt[]
}

model QuizQuestion {
  id            String   @id @default(cuid())
  quizId        String
  type          String
  prompt        String
  options       Json?
  correctAnswer String
  explanation   String?
  createdAt     DateTime @default(now())

  quiz          Quiz     @relation(fields: [quizId], references: [id], onDelete: Cascade)
}

model QuizAttempt {
  id          String   @id @default(cuid())
  quizId      String
  userId      String
  score       Int
  answers     Json
  createdAt   DateTime @default(now())

  quiz        Quiz     @relation(fields: [quizId], references: [id], onDelete: Cascade)
}

model Habit {
  id          String   @id @default(cuid())
  userId      String
  name        String
  description String?
  frequency   String   @default("DAILY")
  targetCount Int      @default(1)
  color       String?
  icon        String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  logs        HabitLog[]
}

model HabitLog {
  id        String   @id @default(cuid())
  habitId   String
  userId    String
  date      DateTime
  count     Int      @default(1)
  completed Boolean  @default(true)
  note      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  habit     Habit    @relation(fields: [habitId], references: [id], onDelete: Cascade)
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([habitId, date])
  @@index([userId, date])
}

enum TransactionType {
  INCOME
  EXPENSE
}

model Transaction {
  id          String          @id @default(cuid())
  userId      String
  type        TransactionType
  amount      Decimal         @db.Decimal(10, 2)
  category    String
  description String?
  date        DateTime
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt

  user        User            @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, date])
  @@index([userId, category])
}

model Budget {
  id           String   @id @default(cuid())
  userId       String
  category     String
  monthlyLimit Decimal  @db.Decimal(10, 2)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, category])
}

model AiPlan {
  id          String   @id @default(cuid())
  userId      String
  provider    AiProvider
  model       String
  date        DateTime
  input       Json
  output      Json
  createdAt   DateTime @default(now())

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, date])
}

model AiReport {
  id          String   @id @default(cuid())
  userId      String
  provider    AiProvider
  model       String
  weekStart   DateTime
  weekEnd     DateTime
  input       Json
  output      Json
  markdown    String?
  createdAt   DateTime @default(now())

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model AiUsageLog {
  id          String   @id @default(cuid())
  userId      String
  provider    AiProvider
  model       String
  feature     String
  promptTokens Int?
  completionTokens Int?
  durationMs  Int?
  success     Boolean
  error       String?
  createdAt   DateTime @default(now())

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

---

## 13. AI Provider Architecture

### 13.1 Goal

The app must support OpenAI and Ollama with the same interface.

### 13.2 Provider Interface

Implement this conceptual interface:

```ts
export type AiProviderName = "openai" | "ollama" | "disabled";

export interface GenerateTextOptions {
  system: string;
  prompt: string;
  temperature?: number;
  maxTokens?: number;
  responseFormat?: "text" | "json";
}

export interface GenerateTextResult {
  text: string;
  raw?: unknown;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
}

export interface AiProviderClient {
  name: AiProviderName;
  model: string;
  generateText(options: GenerateTextOptions): Promise<GenerateTextResult>;
}
```

### 13.3 Provider Factory

```ts
export async function createAiClientForUser(userId: string): Promise<AiProviderClient> {
  // Load user settings.
  // If provider is OPENAI, return OpenAiProvider.
  // If provider is OLLAMA, return OllamaProvider.
  // If disabled, return DisabledProvider.
}
```

### 13.4 OpenAI Provider

Requirements:

- Use server-side environment variable `OPENAI_API_KEY`.
- Never expose key to browser.
- Support model configured in settings.
- Return text output.
- Prefer JSON mode when responseFormat is json if supported by chosen model.

Environment variables:

```env
OPENAI_API_KEY="your-key-here"
```

### 13.5 Ollama Provider

Requirements:

- Use configured base URL.
- Default: `http://localhost:11434`.
- Default model: `llama3.1`.
- Call Ollama API server-side.
- Support local private AI.
- Handle connection refused gracefully.

Example Ollama endpoint:

```txt
POST /api/generate
```

Expected request concept:

```json
{
  "model": "llama3.1",
  "prompt": "...",
  "stream": false,
  "format": "json"
}
```

### 13.6 Disabled Provider

If AI is disabled:

- Return clear error.
- UI should show AI disabled state.
- Non-AI features continue working.

---

## 14. AI Prompt Design

### 14.1 Prompt Rules

All AI prompts must:

- Use clear system instructions.
- Demand JSON only when structured output is needed.
- Include exact schema.
- Tell model not to invent data.
- Tell model to be concise but useful.
- Include user data in delimited blocks.
- Avoid sending unnecessary private data.

### 14.2 JSON Extraction Strategy

AI responses may include text around JSON. Implement a robust parser:

1. Try `JSON.parse(rawText)`.
2. If fails, extract first valid JSON object or array.
3. Validate with Zod.
4. If invalid, retry once with repair prompt.
5. If still invalid, fallback.

### 14.3 AI Planner Prompt

System:

```txt
You are StudentOS AI, an expert academic productivity planner. You create realistic daily plans for students. You never invent tasks. You only use the provided data. Return valid JSON only. No markdown. No commentary.
```

User prompt:

```txt
Create a daily plan using the data below.

Rules:
- Use only the tasks provided.
- Prioritize urgent due dates and high priority tasks.
- Include breaks.
- Do not schedule outside available hours.
- If there is not enough time, list unscheduled tasks.
- Return valid JSON matching the schema exactly.

Schema:
{
  "overview": "string",
  "focusTaskId": "string|null",
  "schedule": [
    {
      "start": "HH:mm",
      "end": "HH:mm",
      "type": "TASK|BREAK|REVIEW|BUFFER",
      "title": "string",
      "taskId": "string|null",
      "reason": "string"
    }
  ],
  "unscheduledTaskIds": ["string"],
  "risks": ["string"],
  "tips": ["string"]
}

Available hours:
{{availableHours}}

Tasks JSON:
{{tasksJson}}

User preferences:
{{preferencesJson}}
```

### 14.4 Note Summary Prompt

System:

```txt
You are StudentOS AI, an expert study assistant. Summarize study notes accurately. Do not add facts not found in the note. Return valid JSON only.
```

Schema:

```json
{
  "summary": "string",
  "keyConcepts": ["string"],
  "importantDetails": ["string"],
  "possibleExamTopics": ["string"]
}
```

### 14.5 Flashcard Prompt

System:

```txt
You generate high-quality study flashcards. Each card must test exactly one concept. Use only the note content. Return valid JSON only.
```

Schema:

```json
{
  "flashcards": [
    {
      "front": "string",
      "back": "string",
      "difficulty": 0
    }
  ]
}
```

Rules:

- Generate 5–15 cards depending on note length.
- Avoid vague cards.
- Avoid yes/no questions unless necessary.
- Keep answers concise.

### 14.6 Quiz Prompt

System:

```txt
You generate practice quizzes from student notes. Use only the provided note. Return valid JSON only.
```

Schema:

```json
{
  "title": "string",
  "questions": [
    {
      "type": "multiple_choice|true_false|short_answer",
      "prompt": "string",
      "options": ["string"],
      "correctAnswer": "string",
      "explanation": "string"
    }
  ]
}
```

Rules:

- Multiple choice must have exactly 4 options.
- True/false must have options `["True", "False"]`.
- Short answer options can be empty.
- Explanation must cite the note concept in plain language.

### 14.7 Weekly Report Prompt

System:

```txt
You are StudentOS AI, a student performance coach. Analyze the user's actual weekly data. Do not invent facts. Return valid JSON only.
```

Schema:

```json
{
  "summary": "string",
  "wins": ["string"],
  "weakSpots": ["string"],
  "patterns": ["string"],
  "recommendations": ["string"],
  "nextWeekFocus": ["string"]
}
```

---

## 15. API / Server Actions Design

### 15.1 General API Rules

Every endpoint/action must:

- Require authenticated user unless public route.
- Validate inputs with Zod.
- Scope database operations by userId.
- Return typed results.
- Handle errors gracefully.

### 15.2 Task Actions

Actions:

```txt
createTask(input)
updateTask(id, input)
deleteTask(id)
completeTask(id)
reopenTask(id)
listTasks(filters)
```

### 15.3 Note Actions

```txt
createNote(input)
updateNote(id, input)
deleteNote(id)
summarizeNote(id)
generateFlashcardsFromNote(id)
generateQuizFromNote(id)
```

### 15.4 Planner Actions

```txt
generateDailyPlan(input)
getPlanForDate(date)
deletePlan(id)
```

### 15.5 Habit Actions

```txt
createHabit(input)
updateHabit(id, input)
deleteHabit(id)
logHabit(habitId, date)
unlogHabit(habitId, date)
getHabitStats()
```

### 15.6 Finance Actions

```txt
createTransaction(input)
updateTransaction(id, input)
deleteTransaction(id)
createBudget(input)
updateBudget(id, input)
deleteBudget(id)
getFinanceSummary(month)
```

### 15.7 AI Settings Actions

```txt
getAiSettings()
updateAiSettings(input)
testAiConnection()
```

`testAiConnection()` must:

- For OpenAI: send minimal test prompt.
- For Ollama: call configured local endpoint.
- Return success/failure and latency.

---

## 16. Validation Schemas

Claude Code should create Zod schemas for:

- Task create/update.
- Note create/update.
- Habit create/update.
- Habit log.
- Transaction create/update.
- Budget create/update.
- AI settings.
- AI planner output.
- AI summary output.
- AI flashcard output.
- AI quiz output.
- AI weekly report output.

Example:

```ts
export const TaskCreateSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(2000).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  dueDate: z.coerce.date().optional(),
  estimatedMinutes: z.number().int().positive().max(1440).optional(),
  course: z.string().max(80).optional(),
  tags: z.array(z.string().max(30)).default([]),
  energyLevel: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM")
});
```

---

## 17. Scoring Algorithms

### 17.1 Task Completion Rate

```txt
completedTasks / totalTasks * 100
```

If totalTasks is 0, return 0 and display empty state.

### 17.2 Habit Completion Rate

```txt
completedHabitLogs / expectedHabitLogs * 100
```

### 17.3 Study Activity Score

For MVP:

```txt
min(100, notesCreatedThisWeek * 15 + flashcardsReviewedThisWeek * 2)
```

### 17.4 Finance Health Score

```txt
if expenses <= 80% of budget: 100
if expenses <= 100% of budget: 70
if expenses <= 120% of budget: 40
else: 20
```

If no budget is set, return neutral 60.

### 17.5 Productivity Score

```txt
round(
  taskCompletionRate * 0.40 +
  habitCompletionRate * 0.25 +
  studyActivityScore * 0.20 +
  financeHealthScore * 0.15
)
```

Clamp to 0–100.

---

## 18. Page-by-Page Design

### 18.1 Landing Page

Purpose:

- Explain app.
- Show value.
- Drive sign up.

Sections:

1. Hero.
2. Feature cards.
3. AI provider privacy section.
4. Dashboard preview mockup.
5. Tech credibility section.
6. CTA.

Hero headline:

```txt
Your AI-powered operating system for student life.
```

Subheadline:

```txt
Plan your day, study smarter, track habits, manage money, and get weekly AI insights — with OpenAI or private local AI through Ollama.
```

### 18.2 Dashboard Page

Components:

- Greeting header.
- AI provider badge.
- Productivity score card.
- Today's plan card.
- Tasks due card.
- Habit streak card.
- Finance card.
- Weekly completion chart.
- Quick actions.

### 18.3 Tasks Page

Components:

- Task list.
- Filters.
- Search input.
- Sort dropdown.
- New task modal.
- Task detail drawer.

Task row should show:

- Checkbox.
- Title.
- Course.
- Priority badge.
- Due date.
- Estimated minutes.

### 18.4 Planner Page

Components:

- Date selector.
- Available hours form.
- Generate button.
- Schedule timeline.
- Risks card.
- Tips card.
- Unscheduled tasks card.

AI loading copy examples:

```txt
Analyzing deadlines...
Balancing your workload...
Building a realistic plan...
```

### 18.5 Notes Page

Components:

- Notes grid/list.
- Course filter.
- Search.
- New note button.
- AI summary badge if summarized.

### 18.6 Note Detail Page

Components:

- Markdown editor.
- Preview panel.
- AI actions toolbar.
- Summary panel.
- Generated flashcards preview.
- Generated quiz button.

### 18.7 Flashcards Page

Components:

- Due cards count.
- Review mode.
- Card flip animation.
- Rating buttons.
- Progress indicator.

### 18.8 Habits Page

Components:

- Habit cards.
- Weekly grid.
- Streak badges.
- Completion rate.
- Add habit modal.

### 18.9 Finance Page

Components:

- Month selector.
- Income/expense summary.
- Add transaction modal.
- Category pie chart.
- Monthly trend chart.
- Budget progress bars.
- AI finance insight button.

### 18.10 Analytics Page

Components:

- Productivity score breakdown.
- Task completion chart.
- Habit heatmap.
- Finance charts.
- Study activity chart.

### 18.11 Reports Page

Components:

- Generate weekly report.
- Report history.
- Report detail.
- Export Markdown button.

### 18.12 Settings Page

Sections:

- Profile.
- Theme.
- AI provider.
- OpenAI model.
- Ollama base URL.
- Ollama model.
- Test connection.
- Daily planning preferences.

AI settings UI must clearly explain:

```txt
OpenAI sends selected content to OpenAI's API.
Ollama runs locally and keeps AI processing on your machine/server if configured locally.
```

---

## 19. Component Architecture

### 19.1 Suggested Folder Structure

```txt
studentos-ai/
  app/
    (auth)/
      sign-in/
      sign-up/
    (dashboard)/
      dashboard/
      tasks/
      planner/
      notes/
      flashcards/
      quizzes/
      habits/
      finance/
      analytics/
      reports/
      settings/
    api/
      ai/
      auth/
  components/
    ui/
    layout/
    dashboard/
    tasks/
    planner/
    notes/
    flashcards/
    habits/
    finance/
    analytics/
    reports/
    settings/
  lib/
    ai/
      providers/
      prompts/
      schemas/
      json.ts
    auth.ts
    db.ts
    validations/
    analytics/
    utils.ts
  prisma/
    schema.prisma
    seed.ts
  tests/
    unit/
    e2e/
  public/
  README.md
  .env.example
```

### 19.2 Important Components

Layout:

- `AppShell`
- `Sidebar`
- `Topbar`
- `MobileNav`
- `AiProviderBadge`

Dashboard:

- `MetricCard`
- `ProductivityScoreCard`
- `TodayPlanCard`
- `WeeklyCompletionChart`

Tasks:

- `TaskList`
- `TaskFilters`
- `TaskForm`
- `TaskPriorityBadge`
- `TaskStatusCheckbox`

Planner:

- `PlannerForm`
- `ScheduleTimeline`
- `PlanRiskCard`
- `PlanTipsCard`

Notes:

- `NoteEditor`
- `MarkdownPreview`
- `AiSummaryPanel`
- `NoteActionsToolbar`

Flashcards:

- `FlashcardReview`
- `FlashcardCard`
- `ReviewRatingButtons`

Habits:

- `HabitGrid`
- `HabitCard`
- `StreakBadge`

Finance:

- `TransactionForm`
- `TransactionList`
- `BudgetProgress`
- `ExpenseCategoryChart`

Analytics:

- `ScoreBreakdown`
- `HabitHeatmap`
- `TaskTrendChart`

Settings:

- `AiSettingsForm`
- `TestAiConnectionButton`

---

## 20. State Management

Use:

- Server components for initial data loading.
- Server actions for mutations where appropriate.
- React Hook Form for forms.
- `useTransition` for server actions.
- Local state for filters and UI modals.
- Optional TanStack Query if using API routes heavily.

Avoid:

- Global state for everything.
- Storing sensitive AI/API data client-side.

---

## 21. Error Handling Strategy

### 21.1 User-Facing Errors

Examples:

- “Could not save task. Please try again.”
- “AI provider is not connected. Check your settings.”
- “Ollama is not reachable at http://localhost:11434.”
- “The AI returned an invalid response. We generated a basic fallback instead.”

### 21.2 Developer Errors

Log server-side:

- Endpoint/action name.
- User ID.
- Provider.
- Duration.
- Error message.
- Stack trace in development only.

### 21.3 AI Error Types

- Missing API key.
- Invalid API key.
- Rate limited.
- Model unavailable.
- Ollama connection refused.
- Ollama model not pulled.
- Invalid JSON response.
- Timeout.

---

## 22. Security Design

### 22.1 Authorization Pattern

Every query must include `userId`.

Bad:

```ts
await prisma.task.findUnique({ where: { id } })
```

Good:

```ts
await prisma.task.findFirst({ where: { id, userId } })
```

### 22.2 Input Validation

Validate all inputs before DB write.

### 22.3 Markdown Security

When rendering Markdown:

- Sanitize HTML.
- Prefer disabling raw HTML.
- Avoid rendering untrusted scripts.

### 22.4 Secrets

Never commit:

- `.env`
- OpenAI keys
- database credentials
- auth secrets

Provide `.env.example` only.

---

## 23. Environment Variables

Create `.env.example`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/studentos_ai"
NEXTAUTH_SECRET="replace-with-random-secret"
NEXTAUTH_URL="http://localhost:3000"
OPENAI_API_KEY=""
```

Optional:

```env
DEFAULT_AI_PROVIDER="OPENAI"
DEFAULT_OPENAI_MODEL="gpt-4o-mini"
DEFAULT_OLLAMA_BASE_URL="http://localhost:11434"
DEFAULT_OLLAMA_MODEL="llama3.1"
```

---

## 24. Local Development Setup

### 24.1 Prerequisites

- Node.js LTS.
- pnpm or npm.
- PostgreSQL.
- Optional Docker.
- Optional Ollama.

### 24.2 Install

```bash
pnpm install
```

### 24.3 Database

```bash
pnpm prisma migrate dev
pnpm prisma db seed
```

### 24.4 Run

```bash
pnpm dev
```

### 24.5 Ollama Setup

```bash
ollama pull llama3.1
ollama serve
```

Then configure settings:

```txt
Provider: Ollama
Base URL: http://localhost:11434
Model: llama3.1
```

---

## 25. Seed Data

Seed script should create:

- Demo user.
- 8 tasks.
- 3 notes.
- 10 flashcards.
- 4 habits.
- 14 habit logs.
- 12 transactions.
- 4 budgets.
- 1 AI plan.

Demo credentials:

```txt
email: demo@studentos.ai
password: password123
```

Use only development seed.

---

## 26. Testing Strategy

### 26.1 Unit Tests

Test:

- Productivity score.
- Habit streak calculation.
- Finance aggregation.
- JSON extraction.
- Zod AI output validation.
- Spaced repetition update.

### 26.2 Component Tests

Test:

- Task form validation.
- AI settings form.
- Dashboard cards with empty state.
- Flashcard review interaction.

### 26.3 E2E Tests

Flows:

1. Register/login.
2. Create task.
3. Generate plan with mocked AI.
4. Create note.
5. Generate summary with mocked AI.
6. Track habit.
7. Add expense.
8. View analytics.

### 26.4 AI Tests

Do not call real AI in CI by default. Mock provider responses.

---

## 27. Implementation Milestones

### Milestone 1: Project Bootstrap

Tasks:

- Create Next.js TypeScript app.
- Add Tailwind.
- Add shadcn/ui.
- Add Prisma.
- Add PostgreSQL config.
- Add Auth.
- Add app shell.

Acceptance:

- App runs.
- Auth works.
- Protected dashboard route works.

### Milestone 2: Database + CRUD Core

Tasks:

- Implement Prisma schema.
- Run migrations.
- Implement tasks CRUD.
- Implement habits CRUD/logging.
- Implement notes CRUD.
- Implement finance CRUD.

Acceptance:

- Data persists.
- User scoping works.

### Milestone 3: Dashboard + Analytics

Tasks:

- Build dashboard cards.
- Add charts.
- Add scoring functions.
- Add empty states.

Acceptance:

- Dashboard reflects database data.
- Charts are stable.

### Milestone 4: AI Provider Layer

Tasks:

- Implement AI interface.
- Implement OpenAI provider.
- Implement Ollama provider.
- Implement settings page.
- Implement test connection.

Acceptance:

- Can switch provider.
- Can test OpenAI.
- Can test Ollama.
- Failures are graceful.

### Milestone 5: AI Features

Tasks:

- AI planner.
- Note summarizer.
- Flashcard generator.
- Quiz generator.
- Weekly report.

Acceptance:

- All AI features work with both providers.
- Outputs validated.
- Invalid outputs handled.

### Milestone 6: Polish

Tasks:

- Dark mode.
- Responsive mobile UI.
- Loading states.
- Error states.
- Animations.
- README.
- Screenshots.

Acceptance:

- App feels portfolio-ready.

### Milestone 7: Testing + Hardening

Tasks:

- Unit tests.
- Component tests.
- E2E tests.
- Security review.
- Performance pass.

Acceptance:

- Tests pass.
- Typecheck passes.
- Lint passes.

---

## 28. Claude Code Build Instructions

Claude Code should follow this sequence:

1. Initialize project and dependencies.
2. Create folder structure.
3. Implement database schema.
4. Implement auth.
5. Implement app shell.
6. Implement CRUD modules.
7. Implement analytics utilities.
8. Implement AI abstraction.
9. Implement OpenAI provider.
10. Implement Ollama provider.
11. Implement AI prompts and schemas.
12. Implement AI features.
13. Implement charts and UI polish.
14. Implement tests.
15. Write README and `.env.example`.

Claude Code must not:

- Put OpenAI key in frontend.
- Skip Zod validation.
- Use fake data in production paths.
- Allow cross-user data access.
- Crash on AI failure.
- Ignore TypeScript errors.

---

## 29. Definition of Done

The app is done when:

- User can sign up/sign in.
- User can manage tasks.
- User can manage notes.
- User can generate AI summaries.
- User can generate flashcards.
- User can generate daily plans.
- User can manage habits.
- User can manage finances.
- Dashboard shows real analytics.
- Settings can switch OpenAI/Ollama.
- Ollama works locally when running.
- OpenAI works when API key exists.
- AI failures are graceful.
- App is responsive.
- Dark mode works.
- Tests pass.
- README explains setup.

---

## 30. README Requirements

The GitHub README must include:

- Project title.
- Short description.
- Demo screenshot.
- Feature list.
- Tech stack.
- Architecture diagram.
- AI provider explanation.
- Setup instructions.
- OpenAI setup.
- Ollama setup.
- Environment variables.
- Database setup.
- Testing.
- Roadmap.
- License.

README tagline:

```txt
StudentOS AI is an AI-powered productivity, study, habit, finance, and analytics dashboard for students — with OpenAI and local Ollama support.
```

---

## 31. Suggested GitHub Repository Description

```txt
AI-powered student life dashboard with tasks, study notes, flashcards, habits, finance tracking, analytics, OpenAI, and local Ollama support.
```

Suggested topics:

```txt
nextjs typescript openai ollama prisma postgresql tailwindcss shadcn-ui productivity student-dashboard ai-dashboard
```

---

## 32. Acceptance Test Checklist

### Auth

- [ ] Register works.
- [ ] Login works.
- [ ] Logout works.
- [ ] Protected routes redirect unauthenticated users.

### Tasks

- [ ] Create task.
- [ ] Edit task.
- [ ] Delete task.
- [ ] Complete task.
- [ ] Filter tasks.
- [ ] Search tasks.

### AI Provider

- [ ] OpenAI test connection works.
- [ ] Ollama test connection works.
- [ ] Disabled mode works.
- [ ] Provider badge updates.

### Planner

- [ ] Generate plan from tasks.
- [ ] Store plan.
- [ ] Render timeline.
- [ ] Handle no tasks.
- [ ] Handle AI failure.

### Notes

- [ ] Create note.
- [ ] Edit note.
- [ ] Summarize note.
- [ ] Generate flashcards.
- [ ] Generate quiz.

### Habits

- [ ] Create habit.
- [ ] Log habit.
- [ ] Calculate streak.
- [ ] Show weekly grid.

### Finance

- [ ] Add income.
- [ ] Add expense.
- [ ] Create budget.
- [ ] Show monthly summary.
- [ ] Show category chart.

### Analytics

- [ ] Productivity score displays.
- [ ] Charts render.
- [ ] Empty states work.

### Reports

- [ ] Generate weekly report.
- [ ] Store report.
- [ ] Export Markdown.

---

## 33. Advanced Enhancement Ideas

After MVP, add:

- Calendar drag-and-drop.
- Pomodoro timer.
- Course management.
- Goal tracking.
- AI roadmap generator.
- RAG over notes.
- File upload for PDFs.
- Voice note transcription.
- GitHub contribution style habit heatmap.
- Local encryption.
- PWA offline mode.

---

## 34. Final Product Quality Bar

StudentOS AI should look and feel like a serious portfolio project. It should demonstrate:

- Full-stack engineering.
- AI integration.
- Local AI support.
- Secure architecture.
- Clean UX.
- Data visualization.
- Database modeling.
- Testing discipline.
- Product thinking.

The final result should be impressive enough to show on GitHub, LinkedIn, and in interviews.

---

## 35. Implementation Notes For AI Coding Agent

If something is ambiguous:

1. Choose the simplest production-grade option.
2. Do not block implementation.
3. Document the decision in code comments or README.
4. Prefer working software over over-engineering.

Priority order:

1. Correctness.
2. Security.
3. Working MVP.
4. Clean UX.
5. Performance.
6. Nice-to-have features.

---

## 36. Minimal Fallback Behavior

If AI is unavailable:

- Planner should create simple rule-based plan.
- Summary should show error and keep note intact.
- Flashcard generation should show retry option.
- Weekly report should show data-only summary.

Rule-based planner fallback:

1. Sort tasks by due date ascending.
2. Then priority descending.
3. Schedule tasks into available time.
4. Add 10–15 minute breaks every 90 minutes.
5. Put remaining tasks into unscheduled list.

---

## 37. Production Readiness Checklist

- [ ] Environment variables documented.
- [ ] No secrets committed.
- [ ] Database migrations committed.
- [ ] Auth secret configured.
- [ ] OpenAI calls server-side only.
- [ ] Ollama URL configurable.
- [ ] Input validation everywhere.
- [ ] Authorization enforced everywhere.
- [ ] Error boundaries added.
- [ ] Loading states added.
- [ ] Empty states added.
- [ ] README complete.
- [ ] License added.
- [ ] Screenshots added.

---

## 38. License Recommendation

Use MIT License for a public portfolio project unless you have another preference.

---

## 39. End of Specification

Build StudentOS AI as a polished, secure, AI-powered student operating system with OpenAI and Ollama support. Prioritize a complete working app over unnecessary complexity. Every core feature should be useful, visually clean, and reliable.

---

## Appendix 1: Detailed UI Acceptance Criteria


- Every page must have a visible title.
- Every primary action must be obvious.
- Use consistent card spacing.
- Use consistent icon sizes.
- Forms must show inline validation.
- Destructive actions require confirmation.
- Long lists must have search or filtering.
- Mobile layout must avoid horizontal scrolling.
- Buttons must have hover and focus states.
- The active sidebar item must be visually clear.

---

## Appendix 2: Detailed Data Access Rules


- Never query user-owned records without userId.
- Never update by id only.
- Never delete by id only.
- Use transactions for multi-record AI generation writes.
- Validate ownership of parent records before creating child records.
- Example: before creating flashcards for noteId, verify the note belongs to current user.

---

## Appendix 3: Detailed AI Validation Rules


- All structured AI output must be validated with Zod.
- Invalid JSON must trigger one repair attempt.
- Repair prompt must include the invalid output and expected schema.
- If repair fails, return a typed fallback.
- Never write invalid AI output into normalized tables.
- Store raw AI output only in logs if useful and safe.

---

## Appendix 4: Detailed Responsive Behavior


- Desktop: persistent sidebar, multi-column dashboard.
- Tablet: collapsible sidebar, two-column cards.
- Mobile: drawer navigation or bottom nav, single-column cards.
- Charts must resize to container width.
- Tables should become cards on mobile where appropriate.

---

## Appendix 5: Detailed Empty State Copy


Tasks: "No tasks yet. Create your first task and let AI plan your day."
Notes: "No notes yet. Add study notes and turn them into flashcards."
Habits: "No habits yet. Start with one small habit you can do daily."
Finance: "No transactions yet. Track your first expense or income."
Reports: "No reports yet. Generate your first weekly AI review."

---

## Appendix 6: Detailed Error Copy


AI unavailable: "AI is unavailable right now. Check your provider settings or try again."
Ollama offline: "Ollama is not reachable. Make sure Ollama is running and the base URL is correct."
OpenAI missing key: "OpenAI API key is missing on the server. Add it to your environment variables."
Save failed: "Could not save changes. Please try again."
Unauthorized: "You do not have permission to access this item."

---

## Appendix 7: Detailed Test Cases


- Creating a task with empty title fails.
- Creating a task with valid input succeeds.
- Completing a task sets completedAt.
- Reopening a task clears completedAt.
- Habit streak resets after missed day.
- Budget warning appears at 80% threshold.
- AI planner validates schema.
- Ollama provider handles connection refused.
- OpenAI provider handles missing API key.
- Markdown preview does not execute scripts.

---

## Appendix 8: Detailed Performance Checklist


- Use database indexes defined in Prisma schema.
- Avoid fetching all historical records for dashboard when month/week data is enough.
- Paginate large lists.
- Lazy-load heavy charts if needed.
- Use server-side aggregation where possible.
- Avoid sending entire note history to AI unless required.

---

## Appendix 9: Detailed Security Checklist


- Enforce auth on server, not only client.
- Use secure cookies.
- Validate all request bodies.
- Escape/sanitize Markdown rendering.
- Never log API keys.
- Rate limit AI endpoints.
- Limit AI prompt size.
- Do not expose stack traces in production.

---

## Appendix 10: Detailed GitHub Polish Checklist


- Add a professional README.
- Add screenshots.
- Add architecture diagram.
- Add setup GIF or demo video if possible.
- Add meaningful GitHub topics.
- Use clean commit history.
- Include roadmap and known limitations.
