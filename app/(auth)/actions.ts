"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { SignUpSchema } from "@/lib/validations";
import { signIn } from "@/lib/auth";

export async function signUpAction(_prev: unknown, formData: FormData) {
  const parsed = SignUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Invalid input." };
  }
  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: "An account with that email already exists." };

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({
    data: {
      name,
      email,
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

  try {
    await signIn("credentials", { email, password, redirect: false });
  } catch {
    // ignore — user can sign in manually
  }
  redirect("/dashboard");
}

export async function signInAction(_prev: unknown, formData: FormData) {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  if (!email || !password) return { error: "Email and password required." };

  try {
    await signIn("credentials", { email, password, redirect: false });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Sign in failed";
    if (msg.includes("NEXT_REDIRECT")) throw e;
    return { error: "Invalid email or password." };
  }
  redirect("/dashboard");
}
