import { Card, PageSkeleton, Skeleton } from "@/components/ui";

/** Loading placeholders shaped like the real screens, so the page doesn't jump. */

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <PageSkeleton>
      <ul className="divide-y divide-line">
        {Array.from({ length: rows }, (_, i) => (
          <li key={i} className="flex items-center gap-3 py-3.5">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-56" />
            </div>
            <Skeleton className="hidden h-8 w-28 sm:block" />
          </li>
        ))}
      </ul>
    </PageSkeleton>
  );
}

export function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-hidden="true">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="rounded-[20px] border border-line bg-white p-4">
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="mt-3 h-7 w-16" />
        </div>
      ))}
    </div>
  );
}

export function OrderCardSkeleton() {
  return (
    <div className="rounded-[20px] border border-line bg-white p-4" aria-hidden="true">
      <div className="flex justify-between">
        <div className="space-y-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-4 w-36" />
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <Skeleton className="mt-4 h-3.5 w-full" />
      <Skeleton className="mt-2 h-3.5 w-2/3" />
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Skeleton className="h-10" />
        <Skeleton className="h-10" />
      </div>
    </div>
  );
}

export function DispatchSkeleton() {
  return (
    <PageSkeleton label="Loading orders">
      <div className="space-y-6">
        <div className="flex items-end justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-11 w-40" />
        </div>
        <StatsSkeleton />
        <div className="grid gap-6 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="h-5 w-32" />
              <OrderCardSkeleton />
              {i === 0 ? <OrderCardSkeleton /> : null}
            </div>
          ))}
        </div>
      </div>
    </PageSkeleton>
  );
}

export function FormSkeleton({ fields = 4 }: { fields?: number }) {
  return (
    <PageSkeleton>
      <Card className="space-y-5">
        {Array.from({ length: fields }, (_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-11 w-full" />
          </div>
        ))}
        <Skeleton className="h-11 w-36" />
      </Card>
    </PageSkeleton>
  );
}
