export default function MenuSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Memuat menu">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="flex gap-4 rounded-xl border border-line bg-card p-4">
          <div className="size-24 shrink-0 rounded-lg bg-raised" />
          <div className="w-full space-y-3 py-1">
            <div className="h-4 w-3/4 rounded bg-raised" />
            <div className="h-3 w-full rounded bg-raised" />
            <div className="h-3 w-1/2 rounded bg-raised" />
          </div>
        </div>
      ))}
    </div>
  );
}
