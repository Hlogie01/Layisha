import { ListSkeleton } from "@/components/skeletons";
import { Card, Skeleton } from "@/components/ui";

export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <Card>
        <ListSkeleton rows={5} />
      </Card>
    </div>
  );
}
