// Netflix-style shimmer skeletons. `fullPage` covers the whole viewport
// (used as the React.lazy Suspense fallback); otherwise renders a single row.
export default function Loader({ fullPage = false, count = 6 }) {
  if (fullPage) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex gap-3 overflow-hidden px-4 sm:px-8">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="shimmer-bg rounded-md min-w-[160px] sm:min-w-[200px] h-[240px] sm:h-[280px] shrink-0"
        />
      ))}
    </div>
  );
}
