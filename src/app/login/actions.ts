"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { setFlash } from "@/lib/flash";
import { allow, clientIp, TOO_MANY } from "@/lib/rate-limit";
import { createClient } from "@/lib/supabase/server";

export interface AuthState {
  error?: string;
  info?: string;
}

const credentials = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = credentials.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const ip = await clientIp();
  const email = parsed.data.email.toLowerCase();
  if (!(await allow(`login:ip:${ip}`, 20, 600)) || !(await allow(`login:email:${email}`, 8, 600))) {
    return { error: TOO_MANY };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    if (error.code !== "invalid_credentials") {
      console.error("[login]", error.code ?? "", error.status ?? "", error.message);
    }
    if (error.code === "email_not_confirmed") {
      return { error: "Please confirm your email first. Check your inbox for the link." };
    }
    if (isSetupProblem(error)) return { error: SETUP_PROBLEM };
    return { error: "Email or password is incorrect." };
  }

  await setFlash("Welcome back");
  redirect("/dashboard");
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = credentials.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  if (!(await allow(`signup:ip:${await clientIp()}`, 5, 3600))) return { error: TOO_MANY };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp(parsed.data);
  if (error) {
    // The real reason goes to the server logs (Vercel → Logs), never to the page.
    console.error("[signup]", error.code ?? "", error.status ?? "", error.message);
    return { error: signUpMessage(error) };
  }

  // If email confirmation is switched on in Supabase, there is no session yet.
  if (!data.session) {
    return { info: "Check your email to confirm your account, then log in." };
  }
  redirect("/onboarding");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

// ---------------------------------------------------------------------------
// Friendly messages for Supabase auth errors. Never reveal whether an email is
// already registered.
// ---------------------------------------------------------------------------

interface AuthErrorLike {
  code?: string;
  status?: number;
  message: string;
}

const SETUP_PROBLEM =
  "Layisha can't reach its account service right now. Please try again shortly. (Admin: check the Supabase URL and keys.)";

function isSetupProblem(error: AuthErrorLike) {
  const m = error.message.toLowerCase();
  return error.status === 401 || m.includes("invalid api key") || m.includes("fetch failed");
}

function signUpMessage(error: AuthErrorLike): string {
  const m = error.message.toLowerCase();
  if (error.code === "weak_password") {
    return "Choose a stronger password: at least 8 characters, not a common one.";
  }
  if (error.code === "email_address_invalid") {
    return "That email address can't be used. Please try a different one.";
  }
  if (error.code === "signup_disabled" || error.code === "email_provider_disabled") {
    return "New sign-ups are switched off at the moment.";
  }
  if (
    error.code === "over_email_send_rate_limit" ||
    m.includes("sending confirmation email") ||
    m.includes("email rate limit")
  ) {
    return "We couldn't send your confirmation email just now. Please try again in an hour.";
  }
  if (error.code === "over_request_rate_limit") {
    return "Too many attempts. Please wait a few minutes and try again.";
  }
  if (isSetupProblem(error)) return SETUP_PROBLEM;
  return "Could not create the account. If you already have one, log in instead.";
}
