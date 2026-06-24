export default function Pagination({ pagination, onPageChange, className = '' }) {
  if (!pagination || pagination.totalPages <= 1) return null;
  const { currentPage, totalPages, total, limit } = pagination;

  // Build page array with ellipsis
  const range = (start, end) => Array.from({ length: end - start + 1 }, (_, i) => start + i);
  const delta = 1;
  const pages = [
    ...range(1, Math.min(1, totalPages)),
    ...(currentPage - delta > 2 ? ['…'] : []),
    ...range(Math.max(2, currentPage - delta), Math.min(totalPages - 1, currentPage + delta)),
    ...(currentPage + delta < totalPages - 1 ? ['…'] : []),
    ...range(Math.max(totalPages, 2), totalPages),
  ].filter((v, i, a) => a.indexOf(v) === i); // dedupe

  const start = (currentPage - 1) * limit + 1;
  const end   = Math.min(currentPage * limit, total);

  return (
    <div className={`flex flex-col sm:flex-row items-center justify-between gap-4 mt-10 ${className}`}>
      <p className="text-sm text-gray-500">
        Showing <span className="font-medium text-gray-700">{start}–{end}</span> of{' '}
        <span className="font-medium text-gray-700">{total}</span> results
      </p>
      <nav className="flex items-center gap-1" aria-label="Pagination">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          ← Prev
        </button>
        {pages.map((p, i) =>
          p === '…' ? (
            <span key={`el-${i}`} className="px-2 py-2 text-gray-400 text-sm select-none">…</span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              aria-current={p === currentPage ? 'page' : undefined}
              className={`w-9 h-9 rounded-lg text-sm font-medium transition ${
                p === currentPage ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {p}
            </button>
          )
        )}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          Next →
        </button>
      </nav>
    </div>
  );
}
