import { Car, Package, Snowflake, Truck, Container, Bus } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  "Bakkie (1 ton)": Car,
  "Panel van": Bus,
  "Truck up to 4 ton": Truck,
  "Truck 4 to 8 ton": Truck,
  "Truck over 8 ton": Container,
  "Refrigerated truck": Snowflake,
};

export function VehicleIcon({ type }: { type: string }) {
  const Icon = ICONS[type] ?? Package;
  return (
    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-hivis" aria-hidden="true">
      <Icon className="h-5 w-5" />
    </span>
  );
}
