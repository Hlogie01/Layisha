"use client";

import { Trash2 } from "lucide-react";
import { ActionButton } from "@/components/action-button";
import { forgetCustomer } from "../actions";

export function ForgetCustomerButton({ customerId, name }: { customerId: string; name: string }) {
  return (
    <ActionButton
      action={forgetCustomer}
      fields={{ customer_id: customerId }}
      variant="danger"
      confirmText={`Remove ${name}'s personal details? Their name, number, location and delivery photos will be deleted. This can't be undone.`}
      success={`${name}'s personal details removed`}
      error="Couldn't remove the details. Only the account owner can do this."
      pendingText="Removing…"
    >
      <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove personal details
    </ActionButton>
  );
}
