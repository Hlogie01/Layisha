import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { FormSkeleton } from "@/components/skeletons";
import { getMembership, homeFor } from "@/lib/dal";
import { CompanyForm } from "./company-form";

export const metadata: Metadata = { title: "Set up your account" };

async function OnboardingGate() {
  const membership = await getMembership();
  if (membership) redirect(homeFor(membership.company));
  return <CompanyForm />;
}

export default function OnboardingPage() {
  return (
    <AuthShell title="Set up your account" subtitle="Tell us a bit about your business so we can set up the right tools.">
      <Suspense fallback={<FormSkeleton />}>
        <OnboardingGate />
      </Suspense>
    </AuthShell>
  );
}
