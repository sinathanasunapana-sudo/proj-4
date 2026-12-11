import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

export default function Pagination({
  page = 1,
  totalPages = 1,
  hasMore = false,
  mode = 'pages',
  loadingMore = false,
  onPageChange,
  onLoadMore,
}) {
  if (mode === 'loadMore') {
    if (!hasMore) return null;
    return (
      <div className="pagination-wrap">
        <button
          type="button"
          className="btn btn-secondary btn-lg"
          onClick={onLoadMore}
          disabled={loadingMore}
        >
          {loadingMore ? 'Loading more stories...' : 'Load More Stories'}
        </button>
      </div>
    );
  }

  if (totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i += 1) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= page - 1 && i <= page + 1)
    ) {
      pages.push(i);
    }
  }

  return (
    <nav className="pagination-wrap" aria-label="Pagination">
      <button
        type="button"
        className="page-btn"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <FiChevronLeft />
      </button>

      {pages.map((num, index) => {
        const prev = pages[index - 1];
        const needsEllipsis = prev && num - prev > 1;
        return (
          <span key={num} style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            {needsEllipsis && <span style={{ color: 'var(--text-muted)' }}>…</span>}
            <button
              type="button"
              className={`page-btn ${num === page ? 'active' : ''}`}
              onClick={() => onPageChange(num)}
              aria-current={num === page ? 'page' : undefined}
            >
              {num}
            </button>
          </span>
        );
      })}

      <button
        type="button"
        className="page-btn"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
      >
        <FiChevronRight />
      </button>
    </nav>
  );
}
