// Centralized prompts for AI features. Keep system messages tight & schema-strict.

export const PLANNER_SYSTEM = `You are StudentOS AI, an expert academic productivity planner. You create realistic daily plans for students. You never invent tasks. You only use the provided data. Return valid JSON only. No markdown. No commentary.`;

export function plannerUserPrompt(args: {
  startTime: string;
  endTime: string;
  breakEveryMinutes: number;
  energyLevel: string;
  userInstruction?: string;
  tasksJson: string;
  focusBlocks?: number;
}): string {
  return `Create a realistic daily plan using ONLY the tasks below.
 
 Rules:
 - Use only the tasks provided. Never invent tasks.
 - Prioritize urgent due dates and high-priority items.
 - Insert short breaks roughly every ${args.breakEveryMinutes} minutes.
 - Stay strictly within available hours ${args.startTime}-${args.endTime}.
 - If there isn't enough time for all tasks, list the leftover task IDs in "unscheduledTaskIds".
 - "focusTaskId" should be the single most important task ID, or null.
 - Return ONE JSON object matching this schema EXACTLY:
 
 {
   "overview": "string",
   "focusTaskId": "string|null",
   "schedule": [
     { "start": "HH:mm", "end": "HH:mm", "type": "TASK|BREAK|REVIEW|BUFFER", "title": "string", "taskId": "string|null", "reason": "string" }
   ],
   "unscheduledTaskIds": ["string"],
   "risks": ["string"],
   "tips": ["string"]
 }
 
 User energy today: ${args.energyLevel}
 ${args.focusBlocks ? `Target number of focus blocks: ${args.focusBlocks}` : ""}
 ${args.userInstruction ? `User instruction: ${args.userInstruction}` : ""}
 
 Tasks JSON:
 ${args.tasksJson}`;
}

export const NOTE_SUMMARY_SYSTEM = `You are StudentOS AI, an expert study assistant. Summarize study notes accurately. Do not add facts not found in the note. Return valid JSON only.`;

export function noteSummaryUserPrompt(args: { title: string; course?: string; content: string }) {
  return `Summarize the following study note.

Return JSON matching:
{
  "summary": "string",
  "keyConcepts": ["string"],
  "importantDetails": ["string"],
  "possibleExamTopics": ["string"]
}

Title: ${args.title}
Course: ${args.course || "N/A"}

Note content:
"""
${args.content.slice(0, 12000)}
"""`;
}

export const FLASHCARD_SYSTEM = `You generate high-quality study flashcards. Each card must test exactly one concept. Use only the note content. Return valid JSON only.`;

export function flashcardUserPrompt(args: { title: string; content: string }) {
  return `Create 5-12 high-quality flashcards from the note below.

Rules:
- Each card tests exactly one concept.
- Avoid vague or yes/no questions.
- Keep answers concise.

Return JSON matching:
{
  "flashcards": [
    { "front": "string", "back": "string", "difficulty": 0 }
  ]
}

Note title: ${args.title}
Note content:
"""
${args.content.slice(0, 12000)}
"""`;
}

export const QUIZ_SYSTEM = `You generate practice quizzes from student notes. Use only the provided note. Return valid JSON only.`;

export function quizUserPrompt(args: { title: string; content: string }) {
  return `Create a practice quiz of 5-8 questions covering the note below.

Rules:
- Mix multiple_choice, true_false, and short_answer.
- multiple_choice must have exactly 4 options.
- true_false must have options ["True","False"].
- short_answer options can be [].
- Provide a brief explanation for each correctAnswer.

Return JSON matching:
{
  "title": "string",
  "questions": [
    { "type": "multiple_choice|true_false|short_answer",
      "prompt": "string",
      "options": ["string"],
      "correctAnswer": "string",
      "explanation": "string" }
  ]
}

Note title: ${args.title}
Note content:
"""
${args.content.slice(0, 12000)}
"""`;
}

export const WEEKLY_REPORT_SYSTEM = `You are StudentOS AI, a student performance coach. Analyze the user's actual weekly data. Do not invent facts. Return valid JSON only.`;

export function weeklyReportUserPrompt(args: { dataJson: string }) {
  return `Analyze the user's weekly activity data below and produce a coaching report.

Rules:
- Use only facts present in the data.
- Be specific, kind, and actionable.
- If data is sparse, say so honestly.

Return JSON matching:
{
  "summary": "string",
  "wins": ["string"],
  "weakSpots": ["string"],
  "patterns": ["string"],
  "recommendations": ["string"],
  "nextWeekFocus": ["string"]
}

Weekly data:
${args.dataJson}`;
}
