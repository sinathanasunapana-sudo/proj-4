import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BlogList from '../components/BlogList';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';
import { getErrorMessage } from '../services/api';
import { fetchBlogs, searchBlogs } from '../services/blogService';
import { BLOG_CATEGORIES } from '../utils/constants';

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'All';
  const initialSort = searchParams.get('sort') || 'latest';
  const initialTag = searchParams.get('tag') || '';
  const initialPage = Math.max(1, parseInt(searchParams.get('page'), 10) || 1);
  const initialQuery = searchParams.get('q') || '';

  const [blogs, setBlogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        let data;
        if (initialQuery) {
          data = await searchBlogs({
            q: initialQuery,
            category: initialCategory !== 'All' ? initialCategory : undefined,
            page: initialPage,
            limit: 9,
          });
        } else {
          data = await fetchBlogs({
            category: initialCategory !== 'All' ? initialCategory : undefined,
            tag: initialTag || undefined,
            sort: initialSort,
            page: initialPage,
            limit: 9,
          });
        }
        if (active) {
          setBlogs(data.blogs || []);
          setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Unable to load articles.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [initialCategory, initialSort, initialTag, initialPage, initialQuery]);

  const updateParams = (updates) => {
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
      <div className="section-header">
        <div>
          <div className="section-kicker">Explore Archive</div>
          <h1 className="section-title">Discover Stories Across Every Topic</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <label htmlFor="sort-select" className="form-hint" style={{ fontWeight: 600 }}>
            Sort by:
          </label>
          <select
            id="sort-select"
            className="form-select"
            style={{ width: 'auto', padding: '8px 14px' }}
            value={initialSort}
            onChange={(e) => updateParams({ sort: e.target.value, page: 1 })}
          >
            <option value="latest">Latest</option>
            <option value="popular">Most Popular</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>
      </div>

      <div style={{ marginBottom: 24, maxWidth: 640 }}>
        <SearchBar
          initialValue={initialQuery}
          onSearch={(q) => updateParams({ q, page: 1 })}
          onClear={() => updateParams({ q: '', page: 1 })}
        />
      </div>

      <div className="category-strip" style={{ marginBottom: 20 }}>
        {['All', ...BLOG_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            className={`category-chip ${initialCategory === cat ? 'active' : ''}`}
            onClick={() => updateParams({ category: cat, page: 1 })}
          >
            {cat}
          </button>
        ))}
      </div>

      {initialTag && (
        <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="form-hint">Filtered by tag:</span>
          <span className="tag-pill">#{initialTag}</span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => updateParams({ tag: '', page: 1 })}
          >
            Clear tag
          </button>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      <BlogList
        blogs={blogs}
        loading={loading}
        emptyTitle="No matching articles found"
        emptyDescription="Try clearing a filter or exploring a different category."
        emptyAction={
          <Link to="/explore" className="btn btn-secondary">
            Reset Filters
          </Link>
        }
      />

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={(nextPage) => {
          updateParams({ page: nextPage });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
