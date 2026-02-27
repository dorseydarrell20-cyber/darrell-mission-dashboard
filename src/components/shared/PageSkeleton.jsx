export default function PageSkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="rs-panel-stone rs-stone-bg">
        <div className="p-4 space-y-3">
          <div className="h-4 bg-rs-stone-light/30 rounded-sm w-1/3" />
          <div className="h-8 bg-rs-stone/20 rounded-sm" />
          <div className="h-8 bg-rs-stone/20 rounded-sm w-2/3" />
        </div>
      </div>
      <div className="rs-panel-stone rs-stone-bg">
        <div className="p-4 space-y-3">
          <div className="h-4 bg-rs-stone-light/30 rounded-sm w-1/4" />
          <div className="h-6 bg-rs-stone/20 rounded-sm" />
          <div className="h-6 bg-rs-stone/20 rounded-sm" />
          <div className="h-6 bg-rs-stone/20 rounded-sm w-3/4" />
        </div>
      </div>
    </div>
  )
}
