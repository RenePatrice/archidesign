/** Instant skeleton while an admin page loads its session-bound data. */
export default function AdminLoading() {
  return (
    <div className="placeholder-glow" aria-busy="true" aria-live="polite">
      <span className="visually-hidden">Chargement…</span>
      <span className="placeholder col-4 rounded mb-2" style={{ height: 32 }} />
      <span className="placeholder col-6 rounded d-block mb-4" />
      <div className="row g-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="col-6 col-xl-3">
            <span className="placeholder w-100 rounded" style={{ height: 112 }} />
          </div>
        ))}
      </div>
      <span className="placeholder w-100 rounded mt-4" style={{ height: 280 }} />
    </div>
  );
}
