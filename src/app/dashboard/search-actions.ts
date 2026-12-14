"use server";

import { requireLogistics } from "@/lib/dal";
import { createClient } from "@/lib/supabase/server";
import type { OrderStatus } from "@/lib/types";

export interface SearchResult {
  id: string;
  reference: string;
  customer: string;
  status: OrderStatus;
  delivery_date: string;
}

/** Finds orders by reference or customer name (last 90 days). */
export async function searchOrders(query: string): Promise<SearchResult[]> {
  const { company } = await requireLogistics();
  const q = query.trim().replace(/[%_,()]/g, " ").slice(0, 60);
  if (q.length < 2) return [];

  const since = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const supabase = await createClient();

  const [byRef, byCustomer] = await Promise.all([
    supabase
      .from("orders")
      .select("id, reference, status, delivery_date, customer:customers(name)")
      .eq("company_id", company.id)
      .gte("delivery_date", since)
      .ilike("reference", `%${q}%`)
      .order("delivery_date", { ascending: false })
      .limit(8),
    supabase
      .from("orders")
      .select("id, reference, status, delivery_date, customer:customers!inner(name)")
      .eq("company_id", company.id)
      .gte("delivery_date", since)
      .ilike("customer.name", `%${q}%`)
      .order("delivery_date", { ascending: false })
      .limit(8),
  ]);

  const seen = new Set<string>();
  const results: SearchResult[] = [];
  for (const row of [...(byRef.data ?? []), ...(byCustomer.data ?? [])]) {
    if (seen.has(row.id)) continue;
    seen.add(row.id);
    const c = Array.isArray(row.customer) ? row.customer[0] : row.customer;
    results.push({
      id: row.id,
      reference: row.reference,
      customer: (c as { name?: string } | null)?.name ?? "",
      status: row.status as OrderStatus,
      delivery_date: row.delivery_date,
    });
  }
  return results.slice(0, 8);
}
