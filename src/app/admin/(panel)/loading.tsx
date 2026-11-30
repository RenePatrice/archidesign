/** Instant skeleton while an admin page loads its session-bound data. */
export default function AdminLoading() {
  return (
    <div aria-busy="true" aria-live="polite" className="animate-pulse">
      <span className="sr-only">Chargement…</span>
      <div className="h-10 w-64 bg-charbon/10" />
      <div className="mt-3 h-4 w-96 max-w-full bg-charbon/5" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 bg-blanc" />
        ))}
      </div>
      <div className="mt-8 h-64 bg-blanc" />
    </div>
  );
}
