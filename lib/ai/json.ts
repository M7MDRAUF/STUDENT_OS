import { z, type ZodTypeAny } from "zod";
import { AiUnavailableError, type AiProviderClient } from "./types";

/** Try to pull a valid JSON object/array from arbitrary AI text. */
export function extractJson(raw: string): unknown {
  if (!raw) throw new Error("Empty AI response");
  // Direct parse
  try {
    return JSON.parse(raw);
  } catch {
    // continue
  }
  // Strip code fences
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    try {
      return JSON.parse(fenced[1]);
    } catch {
      // continue
    }
  }

  // Find balanced blocks starting with { or [
  let searchStart = 0;
  while (searchStart < raw.length) {
    const firstObj = raw.indexOf("{", searchStart);
    const firstArr = raw.indexOf("[", searchStart);
    
    let start = -1;
    if (firstObj !== -1 && firstArr !== -1) {
      start = Math.min(firstObj, firstArr);
    } else if (firstObj !== -1) {
      start = firstObj;
    } else if (firstArr !== -1) {
      start = firstArr;
    }

    if (start === -1) {
      break;
    }

    const openChar = raw[start];
    const closeChar = openChar === "{" ? "}" : "]";
    let depth = 0;
    let inStr = false;
    let esc = false;
    let foundBalanced = false;
    let blockEnd = -1;

    for (let i = start; i < raw.length; i++) {
      const c = raw[i];
      if (esc) {
        esc = false;
        continue;
      }
      if (c === "\\") {
        esc = true;
        continue;
      }
      if (c === '"') {
        inStr = !inStr;
        continue;
      }
      if (inStr) continue;
      if (c === openChar) {
        depth++;
      } else if (c === closeChar) {
        depth--;
        if (depth === 0) {
          foundBalanced = true;
          blockEnd = i;
          break;
        }
      }
    }

    if (foundBalanced && blockEnd !== -1) {
      const candidate = raw.slice(start, blockEnd + 1);
      try {
        return JSON.parse(candidate);
      } catch {
        // This candidate block was not valid JSON, continue search
      }
    }

    // Move search start forward to look for next candidate
    searchStart = start + 1;
  }

  throw new Error("No JSON found in AI response");
}

/**
 * Generate structured JSON: parse → validate with Zod → on failure, repair once.
 * If the second attempt also fails, throws AiUnavailableError(INVALID_JSON).
 */
export async function generateValidatedJson<S extends ZodTypeAny>(
  client: AiProviderClient,
  schema: S,
  args: {
    system: string;
    prompt: string;
    temperature?: number;
    maxTokens?: number;
  },
): Promise<{
  data: z.infer<S>;
  raw: string;
  usage?: { promptTokens?: number; completionTokens?: number };
}> {
  const first = await client.generateText({ ...args, responseFormat: "json" });
  try {
    const parsed = extractJson(first.text);
    const validated = schema.parse(parsed);
    return { data: validated, raw: first.text, usage: first.usage };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    // Repair attempt
    const repaired = await client.generateText({
      system:
        "You previously returned invalid JSON for the user's request. Output ONLY valid JSON conforming to the schema. No prose, no markdown, no code fences.",
      prompt: `The previous response was:\n\n${first.text}\n\nThe validation error was: ${errMsg}\n\nRe-emit valid JSON only that satisfies the original request:\n\n${args.prompt}`,
      temperature: 0,
      maxTokens: args.maxTokens,
      responseFormat: "json",
    });
    try {
      const parsed2 = extractJson(repaired.text);
      const validated2 = schema.parse(parsed2);
      return { data: validated2, raw: repaired.text, usage: repaired.usage };
    } catch (err2) {
      const m2 = err2 instanceof Error ? err2.message : String(err2);
      throw new AiUnavailableError(
        `AI returned invalid JSON after repair attempt: ${m2}`,
        "INVALID_JSON",
      );
    }
  }
}
