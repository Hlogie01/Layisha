"use client";

import { useActionState, useEffect, useRef } from "react";
import { Field, FormMessage, Input, SubmitButton } from "@/components/ui";
import { useActionToast } from "@/components/use-action-toast";
import { addDriver, type FormState } from "../actions";

export function DriverForm() {
  const [state, action] = useActionState<FormState, FormData>(addDriver, {});
  const formRef = useRef<HTMLFormElement>(null);

  useActionToast(state);
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="space-y-4">
      <Field label="Driver name" htmlFor="name">
        <Input id="name" name="name" placeholder="e.g. Sipho Dlamini" required />
      </Field>
      <Field label="Phone number" htmlFor="phone">
        <Input id="phone" name="phone" type="tel" inputMode="tel" placeholder="082 123 4567" required />
      </Field>
      <Field label="Vehicle" htmlFor="vehicle" hint="Optional, e.g. Toyota Hilux, GP 123-456">
        <Input id="vehicle" name="vehicle" />
      </Field>
      <FormMessage message={state.error} />
      <SubmitButton className="w-full" pendingText="Adding…">
        Add driver
      </SubmitButton>
    </form>
  );
}
