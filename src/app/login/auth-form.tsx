"use client";

import { useActionState, useState } from "react";
import { Button, Field, FormMessage, Input } from "@/components/ui";
import { signIn, signUp, type AuthState } from "./actions";

export function AuthForm() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loginState, loginAction, loginPending] = useActionState<AuthState, FormData>(signIn, {});
  const [signupState, signupAction, signupPending] = useActionState<AuthState, FormData>(
    signUp,
    {},
  );

  const isLogin = mode === "login";
  const state = isLogin ? loginState : signupState;
  const pending = isLogin ? loginPending : signupPending;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 rounded-2xl border border-line bg-white p-1 text-sm font-semibold" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={isLogin}
          onClick={() => setMode("login")}
          className={isLogin ? "rounded-xl bg-ink py-2.5 text-chalk shadow-sm transition" : "py-2.5 text-kerb transition hover:text-ink"}
        >
          Log in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!isLogin}
          onClick={() => setMode("signup")}
          className={!isLogin ? "rounded-xl bg-ink py-2.5 text-chalk shadow-sm transition" : "py-2.5 text-kerb transition hover:text-ink"}
        >
          Create account
        </button>
      </div>

      <form action={isLogin ? loginAction : signupAction} className="space-y-4">
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@company.co.za" className="h-12 bg-white" required />
        </Field>
        <Field
          label="Password"
          htmlFor="password"
          hint={isLogin ? undefined : "At least 8 characters"}
        >
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={isLogin ? "current-password" : "new-password"}
            minLength={8}
            className="h-12 bg-white"
            required
          />
        </Field>

        <FormMessage message={state.error} />
        {state.info ? (
          <p className="rounded-lg bg-depot-soft px-3 py-2 text-sm text-depot-dark">{state.info}</p>
        ) : null}

        <Button type="submit" size="lg" className="w-full" loading={pending} loadingText={isLogin ? "Logging in…" : "Creating account…"}>
          {isLogin ? "Log in" : "Create account"}
        </Button>
      </form>
      {!isLogin ? (
        <p className="text-center text-xs text-kerb">Free while we&apos;re in early access. No card needed.</p>
      ) : null}
    </div>
  );
}
