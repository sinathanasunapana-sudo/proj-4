import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import BlogList from '../components/BlogList';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';
import { getErrorMessage } from '../services/api';
import { searchBlogs } from '../services/blogService';
import { BLOG_CATEGORIES } from '../utils/constants';

export default function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') || '';
  const category = searchParams.get('category') || 'All';
  const page = Math.max(1, parseInt(searchParams.get('page'), 10) || 1);

  const [blogs, setBlogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function runSearch() {
      setLoading(true);
      setError('');
      try {
        const data = await searchBlogs({
          q: query,
          category: category !== 'All' ? category : undefined,
          page,
          limit: 9,
        });
        if (active) {
          setBlogs(data.blogs || []);
          setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Search failed. Please try again.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    runSearch();
    return () => {
      active = false;
    };
  }, [query, category, page]);

  const updateSearch = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (!val || val === 'All') {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    });
    setSearchParams(next);
  };

  return (
    <div className="container" style={{ paddingTop: 44 }}>
      <div style={{ maxWidth: 680, marginBottom: 28 }}>
        <div className="section-kicker">Search BLOGSPACE</div>
        <h1 className="section-title" style={{ marginBottom: 16 }}>
          {query ? `Results for “${query}”` : 'Search All Published Stories'}
        </h1>

        <SearchBar
          initialValue={query}
          onSearch={(nextQuery) => updateSearch({ q: nextQuery, page: 1 })}
          onClear={() => updateSearch({ q: '', category: 'All', page: 1 })}
        />
      </div>

      <div className="category-strip" style={{ marginBottom: 22 }}>
        {['All', ...BLOG_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            className={`category-chip ${category === cat ? 'active' : ''}`}
            onClick={() => updateSearch({ category: cat, page: 1 })}
          >
            {cat}
          </button>
        ))}
      </div>

      {!loading && !error && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 22,
            color: 'var(--text-secondary)',
            fontSize: '0.92rem',
          }}
        >
          <span>
            Showing <strong>{pagination.total || 0}</strong> matching{' '}
            {pagination.total === 1 ? 'post' : 'posts'}
            {query ? ` for "${query}"` : ''}
          </span>
          {(query || category !== 'All') && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => updateSearch({ q: '', category: 'All', page: 1 })}
            >
              Clear Search & Filters
            </button>
          )}
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      <BlogList
        blogs={blogs}
        loading={loading}
        emptyTitle="No matching results found"
        emptyDescription={
          query
            ? `We couldn’t find any stories matching "${query}". Try searching with broader keywords, tags, or author names.`
            : 'No published posts match the selected category.'
        }
        emptyAction={
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => updateSearch({ q: '', category: 'All', page: 1 })}
            >
              <FiSearch size={15} /> Clear Search
            </button>
            <Link to="/explore" className="btn btn-primary">
              Browse All Blogs
            </Link>
          </div>
        }
      />

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={(nextPage) => updateSearch({ page: nextPage })}
      />
    </div>
  );
}
