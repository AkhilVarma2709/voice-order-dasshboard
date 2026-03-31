export function OrderSkeleton() {
  return (
    <div className="bg-gray-900 rounded-lg border border-gray-800 border-l-4 border-l-gray-700 p-4 animate-pulse">
      <div className="flex items-start justify-between mb-3">
        <div className="space-y-2">
          <div className="h-4 bg-gray-800 rounded w-36" />
          <div className="h-3 bg-gray-800 rounded w-24" />
        </div>
        <div className="h-6 bg-gray-800 rounded-full w-16" />
      </div>
      <div className="space-y-2 mb-4">
        <div className="h-3 bg-gray-800 rounded w-3/4" />
        <div className="h-3 bg-gray-800 rounded w-1/2" />
      </div>
      <div className="flex items-center justify-between">
        <div className="h-4 bg-gray-800 rounded w-16" />
        <div className="h-8 bg-gray-800 rounded w-28" />
      </div>
    </div>
  )
}
