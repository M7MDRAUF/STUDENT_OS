"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { SettingsUpdateSchema } from "@/lib/validations";
import { createAiClientForUser } from "@/lib/ai/factory";

export async function getSettingsAction() {
  const userId = await requireUserId();
  return prisma.userSettings.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });
}

export async function updateSettingsAction(input: unknown) {
  const userId = await requireUserId();
  // Fetch existing settings to merge partial updates for full schema validation
  const existing = await prisma.userSettings.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });

  const patch = input && typeof input === "object" ? input : {};
  const merged = {
    ...existing,
    ...patch,
  };

  const data = SettingsUpdateSchema.parse(merged);

  const settings = await prisma.userSettings.update({
    where: { userId },
    data,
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
        : (res.error ?? "Connection failed"),
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Unknown error",
    };
  }
}
