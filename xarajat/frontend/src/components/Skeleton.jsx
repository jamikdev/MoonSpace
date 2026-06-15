export default function Skeleton({ className = "" }) {
  return (
    <div
      className={`bg-card rounded-xl animate-pulse ${className}`}
    />
  );
}

export function SkeletonPage() {
  return (
    <div className="flex flex-col gap-4 p-4">
      <Skeleton className="h-36" />
      <Skeleton className="h-10" />
      <Skeleton className="h-28" />
      <Skeleton className="h-48" />
      <Skeleton className="h-36" />
    </div>
  );
}
