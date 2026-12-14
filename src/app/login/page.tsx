import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { AuthForm } from "./auth-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AuthShell title="Welcome to Layisha" subtitle="Log in to run today's deliveries, or create a free account.">
      <AuthForm />
    </AuthShell>
  );
}
