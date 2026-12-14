import { ListSkeleton } from "@/components/skeletons";
import { Skeleton } from "@/components/ui";

export default function Loading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-9 w-32" />
      <div className="grid min-h-[60vh] gap-4 md:grid-cols-[18rem_minmax(0,1fr)]">
        <div className="rounded-[20px] border border-line bg-white px-4">
          <ListSkeleton rows={5} />
        </div>
        <div className="hidden rounded-[20px] border border-line bg-white md:block" />
      </div>
    </div>
  );
}
