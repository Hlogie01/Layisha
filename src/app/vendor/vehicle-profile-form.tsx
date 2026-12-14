"use client";

import { useActionState } from "react";
import { Check } from "lucide-react";
import { Button, Field, FormMessage, Input } from "@/components/ui";
import { VEHICLE_TYPES } from "@/lib/types";
import { useActionToast } from "@/components/use-action-toast";
import type { VendorState } from "./actions";
import { VehicleIcon } from "./vehicle-icon";

export function VehicleProfileForm({
  action: serverAction,
  submitLabel,
  defaults,
}: {
  action: (prev: VendorState, formData: FormData) => Promise<VendorState>;
  submitLabel: string;
  defaults?: { vehicle_types: string[]; fleet_size: number | null; service_area: string | null };
}) {
  const [state, action, pending] = useActionState<VendorState, FormData>(serverAction, {});
  useActionToast(state);

  return (
    <form action={action} className="space-y-6">
      <fieldset className="space-y-3">
        <legend className="mb-3 text-sm font-semibold text-ink">Which vehicles do you rent out?</legend>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
          {VEHICLE_TYPES.map((t) => (
            <label key={t} className="group relative cursor-pointer">
              <input
                type="checkbox"
                name="vehicle_types"
                value={t}
                defaultChecked={defaults?.vehicle_types.includes(t)}
                className="peer sr-only"
              />
              <span className="lift flex h-full flex-col gap-3 rounded-2xl border-2 border-line bg-white p-3.5 transition peer-checked:border-ink peer-checked:bg-hivis-soft peer-focus-visible:ring-2 peer-focus-visible:ring-hivis">
                <VehicleIcon type={t} />
                <span className="text-sm font-semibold leading-tight">{t}</span>
              </span>
              <span className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-line bg-white text-transparent transition peer-checked:border-ink peer-checked:bg-ink peer-checked:text-hivis">
                <Check className="h-3 w-3" aria-hidden="true" />
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
        <Field label="How many vehicles?" htmlFor="fleet_size">
          <Input
            id="fleet_size"
            name="fleet_size"
            type="number"
            inputMode="numeric"
            min="1"
            defaultValue={defaults?.fleet_size ?? 1}
          />
        </Field>
        <Field label="Areas you serve" htmlFor="service_area" hint="Towns or regions, e.g. Tembisa, Midrand, East Rand">
          <Input id="service_area" name="service_area" placeholder="e.g. Gauteng East" defaultValue={defaults?.service_area ?? ""} />
        </Field>
      </div>
      <FormMessage message={state.error} />
      <Button type="submit" size="lg" loading={pending} loadingText="Saving…">
        {submitLabel}
      </Button>
    </form>
  );
}
