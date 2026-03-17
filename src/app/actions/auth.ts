"use server";

import { z } from "zod";
import { redirect } from "next/navigation";

import { authenticate, clearSession, createSession, getCurrentUser, getUserHomePath } from "@/lib/auth";

export type FormState = {
  error?: string;
};

const loginSchema = z.object({
  phone: z.string().trim().min(6, "Phone is required."),
  password: z.string().min(4, "Password is required.")
});

export async function loginAction(_: FormState, formData: FormData) {
  const parsed = loginSchema.safeParse({
    phone: formData.get("phone"),
    password: formData.get("password")
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid credentials."
    };
  }

  const user = await authenticate(parsed.data.phone, parsed.data.password);

  if (!user) {
    return {
      error: "Phone or password is incorrect."
    };
  }

  await createSession({
    userId: user.id,
    role: user.role,
    merchantId: user.merchantId
  });

  redirect(getUserHomePath(user));
}

export async function logoutAction() {
  await clearSession();
  redirect("/login");
}

export async function redirectIfAuthenticated() {
  const user = await getCurrentUser();

  if (user) {
    redirect(getUserHomePath(user));
  }
}
