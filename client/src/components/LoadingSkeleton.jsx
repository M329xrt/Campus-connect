export function EventCardSkeleton() {
  return (
    <div className="bg-white border border-stone-200 rounded-xl overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-stone-200/80" />
      <div className="p-5 space-y-3">
        <div className="h-3 w-32 bg-stone-200 rounded" />
        <div className="h-6 w-4/5 bg-stone-200 rounded" />
        <div className="h-4 w-2/3 bg-stone-200 rounded" />
        <div className="pt-3 border-t border-stone-100 flex justify-between">
          <div className="h-4 w-28 bg-stone-200 rounded" />
          <div className="h-4 w-20 bg-stone-200 rounded" />
        </div>
      </div>
    </div>
  );
}

export function PageLoader({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-sm text-[#525B6B]">
      <div
        className="w-7 h-7 border-2 border-stone-300 border-t-[#1D4ED8] rounded-full animate-spin"
        aria-hidden="true"
      />
      <p className="mt-3">{label}</p>
    </div>
  );
}
