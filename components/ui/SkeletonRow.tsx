export function SkeletonRow() {
  return (
    <div className="bg-white rounded-2xl p-4 flex items-center gap-3 shadow-sm animate-pulse">
      <div className="w-12 h-12 rounded-xl bg-gray-200 flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3 bg-gray-200 rounded w-3/4" />
        <div className="h-2.5 bg-gray-100 rounded w-1/2" />
      </div>
      <div className="w-16 h-4 bg-gray-200 rounded" />
    </div>
  )
}
