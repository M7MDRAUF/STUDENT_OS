"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { SettingsUpdateSchema } from "@/lib/validations";
import { createAiClientForUser } from "@/lib/ai/factory";

export async function getSettingsAction() {
  const userId = await requireUserId();
  const existing = await prisma.userSettings.findUnique({ where: { userId } });
  if (existing) return existing;
  return prisma.userSettings.create({ data: { userId } });
}

export async function updateSettingsAction(input: unknown) {
  const userId = await requireUserId();
  const data = SettingsUpdateSchema.parse(input);
  const settings = await prisma.userSettings.upsert({
    where: { userId },
    create: { userId, ...data },
    update: { ...data },
  });
  revalidatePath("/settings");
  return settings;
}

export async function testAiConnectionAction(): Promise<{ ok: boolean; message: string }> {
  const userId = await requireUserId();
  try {
    const client = await createAiClientForUser(userId);
    const res = await client.testConnection();
    return {
      ok: res.ok,
      message: res.ok
        ? `Connected to ${client.name} (${client.model}) in ${res.latencyMs}ms`
        : res.error ?? "Connection failed",
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Unknown error",
    };
  }
}
