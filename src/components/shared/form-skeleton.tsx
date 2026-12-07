import { Skeleton } from "@/components/ui/skeleton";

export function FormSkeleton() {
  return (
    <div className="grid gap-5 rounded-md border bg-card p-6">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="grid gap-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className={i === 2 ? "h-32 w-full" : "h-10 w-full"} />
        </div>
      ))}
    </div>
  );
}
