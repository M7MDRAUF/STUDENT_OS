"use server";
import { requireUserId } from "@/lib/auth";
import { getDashboardData } from "@/lib/analytics";

export async function loadDashboardAction() {
  const userId = await requireUserId();
  return getDashboardData(userId);
}
