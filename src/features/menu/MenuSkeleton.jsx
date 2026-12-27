export default function MenuSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-x-12 gap-y-6 md:grid-cols-2" aria-busy="true" aria-label="Memuat menu">
      {Array.from({ length: count }, (_, idx) => (
        <div key={idx} className="flex gap-4">
          <div className="size-20 shrink-0 rounded-xl bg-surface" />
          <div className="w-full space-y-3 py-2">
            <div className="h-4 w-1/2 rounded bg-surface" />
            <div className="h-3 w-3/4 rounded bg-surface" />
          </div>
        </div>
      ))}
    </div>
  );
}
