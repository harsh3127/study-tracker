export default function AppLoading() {
  return (
    <div className="space-y-4 pt-2">
      <div className="space-y-2">
        <div className="h-7 w-48 rounded-md bg-muted animate-pulse" />
        <div className="h-4 w-72 rounded-md bg-muted/70 animate-pulse" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-lg border bg-card p-4 space-y-2">
            <div className="h-3 w-16 rounded bg-muted animate-pulse" />
            <div className="h-6 w-12 rounded bg-muted animate-pulse" />
            <div className="h-3 w-24 rounded bg-muted/70 animate-pulse" />
          </div>
        ))}
      </div>

      <div className="space-y-3 pt-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-lg border bg-card p-4 space-y-3">
            <div className="h-4 w-32 rounded bg-muted animate-pulse" />
            <div className="h-3 w-full rounded bg-muted/70 animate-pulse" />
            <div className="h-3 w-4/5 rounded bg-muted/70 animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}