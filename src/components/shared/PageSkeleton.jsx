export default function PageSkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="rs-panel">
        <div className="p-4 space-y-3">
          <div className="h-4 bg-rs-border/30 rounded w-1/3" />
          <div className="h-8 bg-rs-border/20 rounded" />
          <div className="h-8 bg-rs-border/20 rounded w-2/3" />
        </div>
      </div>
      <div className="rs-panel">
        <div className="p-4 space-y-3">
          <div className="h-4 bg-rs-border/30 rounded w-1/4" />
          <div className="h-6 bg-rs-border/20 rounded" />
          <div className="h-6 bg-rs-border/20 rounded" />
          <div className="h-6 bg-rs-border/20 rounded w-3/4" />
        </div>
      </div>
    </div>
  )
}
