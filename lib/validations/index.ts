import { z } from "zod";

// --- Enums ---

export const TaskStatus = z.enum(["TODO", "IN_PROGRESS", "DONE", "ARCHIVED"]);
export type TaskStatus = z.infer<typeof TaskStatus>;

export const TaskPriority = z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]);
export type TaskPriority = z.infer<typeof TaskPriority>;

export const EnergyLevel = z.enum(["LOW", "MEDIUM", "HIGH"]);
export type EnergyLevel = z.infer<typeof EnergyLevel>;

export const TransactionType = z.enum(["INCOME", "EXPENSE"]);
export type TransactionType = z.infer<typeof TransactionType>;

export const AiProvider = z.enum(["OPENAI", "OLLAMA", "DISABLED"]);
export type AiProvider = z.infer<typeof AiProvider>;

// --- Auth ---

export const SignUpSchema = z.object({
  name: z.string().min(1).max(80),
  email: z.string().email(),
  password: z.string().min(6).max(100),
});

export const SignInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// --- Tasks ---

export const TaskCreateSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(2000).optional().or(z.literal("")),
  status: TaskStatus.default("TODO"),
  priority: TaskPriority.default("MEDIUM"),
  dueDate: z.coerce.date().optional().nullable(),
  estimatedMinutes: z.coerce.number().int().positive().max(1440).optional().nullable(),
  course: z.string().max(80).optional().or(z.literal("")),
  tags: z.array(z.string().max(30)).default([]),
  energyLevel: EnergyLevel.default("MEDIUM"),
});
export type TaskCreateInput = z.infer<typeof TaskCreateSchema>;

export const TaskUpdateSchema = TaskCreateSchema.partial();
export type TaskUpdateInput = z.infer<typeof TaskUpdateSchema>;

// --- Notes ---

export const NoteCreateSchema = z.object({
  title: z.string().min(1).max(200),
  course: z.string().max(80).optional().or(z.literal("")),
  contentMarkdown: z.string().max(100_000).default(""),
  tags: z.array(z.string().max(30)).default([]),
});
export type NoteCreateInput = z.infer<typeof NoteCreateSchema>;

export const NoteUpdateSchema = NoteCreateSchema.partial();
export type NoteUpdateInput = z.infer<typeof NoteUpdateSchema>;

// --- Habits ---

export const HabitCreateSchema = z.object({
  name: z.string().min(1).max(80),
  description: z.string().max(500).optional().or(z.literal("")),
  frequency: z.enum(["DAILY", "WEEKLY"]).default("DAILY"),
  targetCount: z.coerce.number().int().positive().max(50).default(1),
  color: z.string().max(20).optional().or(z.literal("")),
  icon: z.string().max(20).optional().or(z.literal("")),
});
export type HabitCreateInput = z.infer<typeof HabitCreateSchema>;

export const HabitUpdateSchema = HabitCreateSchema.partial();

// --- Finance ---

export const TransactionCreateSchema = z.object({
  type: TransactionType,
  amount: z.coerce.number().positive().max(1_000_000),
  category: z.string().min(1).max(50),
  description: z.string().max(200).optional().or(z.literal("")),
  date: z.coerce.date(),
});
export type TransactionCreateInput = z.infer<typeof TransactionCreateSchema>;
export const TransactionUpdateSchema = TransactionCreateSchema.partial();

export const BudgetCreateSchema = z.object({
  category: z.string().min(1).max(50),
  monthlyLimit: z.coerce.number().positive().max(1_000_000),
});
export type BudgetCreateInput = z.infer<typeof BudgetCreateSchema>;
export const BudgetUpdateSchema = BudgetCreateSchema.partial();

// --- Settings ---

export const SettingsUpdateSchema = z.object({
  aiProvider: AiProvider.optional(),
  openaiModel: z.string().min(1).max(80).optional(),
  openaiApiKey: z.string().max(200).optional().nullable(),
  ollamaBaseUrl: z.string().url().optional(),
  ollamaModel: z.string().min(1).max(80).optional(),
  dailyPlanningStart: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .optional(),
  dailyPlanningEnd: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .optional(),
  breakEveryMinutes: z.coerce.number().int().min(15).max(240).optional(),
  theme: z.enum(["system", "light", "dark"]).optional(),
}).refine(
  (data) => {
    if (data.dailyPlanningStart && data.dailyPlanningEnd) {
      return data.dailyPlanningStart < data.dailyPlanningEnd;
    }
    return true;
  },
  {
    message: "Start time must be before end time.",
    path: ["dailyPlanningStart"],
  }
);
export type SettingsUpdateInput = z.infer<typeof SettingsUpdateSchema>;

// --- Planner inputs ---

export const PlannerInputSchema = z.object({
  date: z.coerce.date().default(() => new Date()),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  breakEveryMinutes: z.coerce.number().int().min(15).max(240).default(90),
  energyLevel: EnergyLevel.default("MEDIUM"),
  userInstruction: z.string().max(500).optional().or(z.literal("")),
});
export type PlannerInput = z.infer<typeof PlannerInputSchema>;

export const GeneratePlanInputSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  focusBlocks: z.coerce.number().int().min(1).max(10).optional(),
  includeHabits: z.boolean().optional(),
  userInstruction: z.string().max(500).optional().or(z.literal("")),
  energyLevel: EnergyLevel.optional(),
});
export type GeneratePlanInput = z.infer<typeof GeneratePlanInputSchema>;

// --- Flashcard review ---

export const FlashcardReviewSchema = z.object({
  rating: z.enum(["AGAIN", "HARD", "GOOD", "EASY"]),
});

export const IdSchema = z.string().cuid();
