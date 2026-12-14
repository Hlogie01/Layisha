"use client";

import { useState, useTransition } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { createDriverLink, type DriverLinkResult } from "../actions";

export function DriverLinkButton({ driverId, hasLink }: { driverId: string; hasLink: boolean }) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<DriverLinkResult | null>(null);

  if (result?.kind === "link") return <WhatsAppButton href={result.waUrl} />;

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      loading={pending}
      loadingText="Creating…"
      onClick={() => {
        if (hasLink && !confirm("Send a new link? The driver's old link will stop working.")) return;
        startTransition(async () => {
          const r = await createDriverLink(driverId);
          setResult(r);
          if (r.kind === "link") toast.success("App link ready. Tap the green button to send it on WhatsApp.");
          else toast.error(r.error);
        });
      }}
    >
      <Send className="h-4 w-4" aria-hidden="true" />
      {hasLink ? "Send new app link" : "Send app link"}
    </Button>
  );
}
