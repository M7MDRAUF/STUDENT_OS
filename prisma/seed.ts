import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function daysAgo(n: number, h = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(h, 0, 0, 0);
  return d;
}
function daysFromNow(n: number, h = 18): Date {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(h, 0, 0, 0);
  return d;
}
function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

async function main() {
  console.log("Seeding StudentOS AI dev database...");

  const email = "demo@studentos.ai";
  const passwordHash = await bcrypt.hash("password123", 10);

  // Cleanly remove demo user's data and recreate
  await prisma.user.deleteMany({ where: { email } });

  const user = await prisma.user.create({
    data: {
      email,
      name: "Demo Student",
      passwordHash,
      settings: {
        create: {
          aiProvider: process.env.DEFAULT_AI_PROVIDER || "OLLAMA",
          openaiModel: process.env.DEFAULT_OPENAI_MODEL || "gpt-4o-mini",
          ollamaBaseUrl: process.env.DEFAULT_OLLAMA_BASE_URL || "http://localhost:11434",
          ollamaModel: process.env.DEFAULT_OLLAMA_MODEL || "llama3.1",
        },
      },
    },
  });
  console.log("Created demo user:", user.email);

  // Tasks
  await prisma.task.createMany({
    data: [
      {
        userId: user.id,
        title: "Finish CS101 Problem Set 3",
        description: "Recursion + binary trees",
        status: "TODO",
        priority: "HIGH",
        dueDate: daysFromNow(1),
        estimatedMinutes: 120,
        course: "CS101",
        tags: JSON.stringify(["homework"]),
        energyLevel: "HIGH",
      },
      {
        userId: user.id,
        title: "Read Chapter 4: Linear Algebra",
        priority: "MEDIUM",
        dueDate: daysFromNow(2),
        estimatedMinutes: 60,
        course: "MATH201",
        tags: JSON.stringify(["reading"]),
      },
      {
        userId: user.id,
        title: "Lab report draft",
        priority: "URGENT",
        dueDate: daysAgo(1),
        estimatedMinutes: 90,
        course: "PHYS101",
        tags: JSON.stringify(["writing", "overdue"]),
        energyLevel: "MEDIUM",
      },
      {
        userId: user.id,
        title: "Review flashcards (Bio)",
        priority: "LOW",
        dueDate: daysFromNow(0),
        estimatedMinutes: 30,
        course: "BIO110",
        tags: JSON.stringify(["review"]),
      },
      {
        userId: user.id,
        title: "Submit financial aid form",
        priority: "HIGH",
        dueDate: daysFromNow(5),
        estimatedMinutes: 20,
        tags: JSON.stringify(["admin"]),
      },
      {
        userId: user.id,
        title: "Group project meeting prep",
        status: "IN_PROGRESS",
        priority: "MEDIUM",
        dueDate: daysFromNow(3),
        estimatedMinutes: 45,
        course: "CS101",
      },
      {
        userId: user.id,
        title: "Write essay outline",
        priority: "MEDIUM",
        dueDate: daysFromNow(4),
        estimatedMinutes: 60,
        course: "ENG200",
      },
      {
        userId: user.id,
        title: "Email professor about office hours",
        status: "DONE",
        priority: "LOW",
        completedAt: daysAgo(2, 10),
        estimatedMinutes: 10,
        actualMinutes: 5,
      },
    ],
  });

  // Notes
  const noteA = await prisma.studyNote.create({
    data: {
      userId: user.id,
      title: "Recursion Basics",
      course: "CS101",
      contentMarkdown: `# Recursion
A function that calls itself.

## Key Ideas
- **Base case**: the stopping condition.
- **Recursive case**: progresses toward the base case.

## Example
\`\`\`js
function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}
\`\`\`

## Why It Matters
Recursion makes tree and graph traversal natural.
`,
      tags: JSON.stringify(["cs", "fundamentals"]),
    },
  });

  await prisma.studyNote.create({
    data: {
      userId: user.id,
      title: "Linear Algebra: Vectors",
      course: "MATH201",
      contentMarkdown: `# Vectors
A vector has magnitude and direction.

- Dot product: \`a·b = |a||b|cos(θ)\`
- Cross product yields a perpendicular vector.
`,
      tags: JSON.stringify(["math"]),
    },
  });

  await prisma.studyNote.create({
    data: {
      userId: user.id,
      title: "Newton's Laws",
      course: "PHYS101",
      contentMarkdown: `# Newton's Three Laws
1. Inertia.
2. F = ma.
3. Action–reaction.
`,
      tags: JSON.stringify(["physics"]),
    },
  });

  // Flashcards on noteA
  const fc = [
    { front: "What is a base case in recursion?", back: "The condition that stops recursion." },
    {
      front: "What is the recursive case?",
      back: "The branch that calls the function again, progressing toward the base case.",
    },
    {
      front: "Why do recursive functions need a base case?",
      back: "Without one, recursion never stops and a stack overflow occurs.",
    },
    {
      front: "Give an example of a problem suited to recursion.",
      back: "Tree traversal, factorial, Fibonacci, divide-and-conquer.",
    },
    {
      front: "What's factorial(0)?",
      back: "1, by definition.",
    },
    {
      front: "Recursion vs iteration: trade-off?",
      back: "Recursion is clearer for tree-shaped problems but uses more stack memory.",
    },
    { front: "Tail recursion?", back: "The recursive call is the last operation in the function." },
    {
      front: "What does the call stack store?",
      back: "Frames with local variables and the return address for each call.",
    },
    {
      front: "What is divide-and-conquer?",
      back: "Split the problem into smaller subproblems, solve, then combine.",
    },
    {
      front: "Common bug in recursion?",
      back: "Missing or wrong base case, leading to infinite recursion.",
    },
  ];
  await prisma.flashcard.createMany({
    data: fc.map((c) => ({
      userId: user.id,
      noteId: noteA.id,
      front: c.front,
      back: c.back,
      nextReviewAt: new Date(),
    })),
  });

  // Habits
  const habitsData = [
    { name: "Study 60 minutes", icon: "📚", color: "violet" },
    { name: "Exercise", icon: "🏃", color: "emerald" },
    { name: "Read 20 pages", icon: "📖", color: "amber" },
    { name: "Sleep before midnight", icon: "🛏️", color: "blue" },
  ];
  const habits = await Promise.all(
    habitsData.map((h) => prisma.habit.create({ data: { userId: user.id, ...h } })),
  );

  // Habit logs for last 14 days (varied)
  for (let i = 0; i < 14; i++) {
    const day = startOfDay(daysAgo(i));
    for (const h of habits) {
      // ~70% completion rate
      if (Math.random() < 0.7) {
        try {
          await prisma.habitLog.create({
            data: { habitId: h.id, userId: user.id, date: day, completed: true },
          });
        } catch {
          // unique constraint dup
        }
      }
    }
  }

  // Transactions for current month
  const now = new Date();
  const tx = [
    { type: "INCOME", amount: 1200, category: "Scholarship", description: "Monthly stipend" },
    { type: "INCOME", amount: 200, category: "Side gig", description: "Tutoring" },
    { type: "EXPENSE", amount: 450, category: "Rent" },
    { type: "EXPENSE", amount: 85, category: "Groceries" },
    { type: "EXPENSE", amount: 30, category: "Transport" },
    { type: "EXPENSE", amount: 55, category: "Books" },
    { type: "EXPENSE", amount: 12, category: "Coffee" },
    { type: "EXPENSE", amount: 22, category: "Coffee" },
    { type: "EXPENSE", amount: 18, category: "Eating out" },
    { type: "EXPENSE", amount: 35, category: "Eating out" },
    { type: "EXPENSE", amount: 60, category: "Subscriptions" },
    { type: "EXPENSE", amount: 14, category: "Snacks" },
  ];
  for (let i = 0; i < tx.length; i++) {
    const t = tx[i]!;
    const d = new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - (i % 20)));
    await prisma.transaction.create({
      data: {
        userId: user.id,
        type: t.type,
        amount: t.amount,
        category: t.category,
        description: t.description ?? "",
        date: d,
      },
    });
  }

  await prisma.budget.createMany({
    data: [
      { userId: user.id, category: "Rent", monthlyLimit: 500 },
      { userId: user.id, category: "Groceries", monthlyLimit: 150 },
      { userId: user.id, category: "Eating out", monthlyLimit: 80 },
      { userId: user.id, category: "Coffee", monthlyLimit: 40 },
    ],
  });

  console.log("Seed complete.");
  console.log("Login: demo@studentos.ai / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
