import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiArrowRight, FiCompass, FiEdit3, FiStar } from 'react-icons/fi';
import Avatar from '../components/Avatar';
import BlogList from '../components/BlogList';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import { fetchBlogs } from '../services/blogService';
import { BLOG_CATEGORIES } from '../utils/constants';
import { formatDate } from '../utils/formatDate';
import { resolveMediaUrl } from '../utils/mediaUrl';

export default function Home() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [featuredBlogs, setFeaturedBlogs] = useState([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);

  const [latestBlogs, setLatestBlogs] = useState([]);
  const [latestLoading, setLatestLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalPosts, setTotalPosts] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadFeatured() {
      setFeaturedLoading(true);
      try {
        const data = await fetchBlogs({ sort: 'popular', limit: 3, page: 1 });
        if (active) {
          setFeaturedBlogs(data.blogs || []);
        }
      } catch {
        // Non-fatal: latest posts section surfaces errors
      } finally {
        if (active) setFeaturedLoading(false);
      }
    }
    loadFeatured();
    return () => {
      active = false;
    };
  }, []);

  const loadLatest = useCallback(async (targetPage = 1, category = 'All', append = false) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLatestLoading(true);
    }
    setError('');

    try {
      const params = { page: targetPage, limit: 6, sort: 'latest' };
      if (category && category !== 'All') {
        params.category = category;
      }
      const data = await fetchBlogs(params);
      const incoming = data.blogs || [];
      setLatestBlogs((prev) => (append ? [...prev, ...incoming] : incoming));
      setPage(data.pagination?.page || targetPage);
      setHasMore(Boolean(data.pagination?.hasMore));
      setTotalPosts(data.pagination?.total || incoming.length);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load blog posts right now.'));
    } finally {
      setLatestLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    loadLatest(1, selectedCategory, false);
  }, [selectedCategory, loadLatest]);

  const handleCategorySelect = (cat) => {
    setSelectedCategory(cat);
    setPage(1);
  };

  const handleLoadMore = () => {
    loadLatest(page + 1, selectedCategory, true);
  };

  const handleSearch = (query) => {
    if (!query) {
      navigate('/search');
      return;
    }
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  const leadFeatured = featuredBlogs[0];
  const secondaryFeatured = featuredBlogs.slice(1, 3);

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-inner">
          <div>
            <span className="hero-eyebrow">
              <FiStar size={14} aria-hidden="true" /> Welcome to BLOGSPACE
            </span>
            <h1 className="hero-title">
              Where thoughtful ideas find their lasting voice.
            </h1>
            <p className="hero-subtitle">
              Read independent essays, software engineering breakdowns, design craft, and cultural
              perspectives — or publish your own stories on a clean, distraction-free platform.
            </p>

            <div style={{ maxWidth: 540, marginBottom: 24 }}>
              <SearchBar
                onSearch={handleSearch}
                placeholder="Search articles by title, topic, tag, or author..."
              />
            </div>

            <div className="hero-actions">
              <Link to="/explore" className="btn btn-primary btn-lg">
                <FiCompass size={18} aria-hidden="true" /> Explore Blogs
              </Link>
              <Link
                to={isAuthenticated ? '/create' : '/register'}
                className="btn btn-secondary btn-lg"
              >
                <FiEdit3 size={18} aria-hidden="true" />
                {isAuthenticated ? 'Write a Story' : 'Start Writing'}
              </Link>
            </div>
          </div>

          <aside className="hero-aside-card" aria-label="Editorial spotlight">
            <p className="hero-aside-quote">
              “Good writing slows down the noise and turns lived experience into shared clarity.”
            </p>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 18 }}>
              BLOGSPACE Editorial Desk
            </div>
            <div className="hero-stats">
              <div>
                <div className="hero-stat-label">Published Stories</div>
                <div className="hero-stat-value">{totalPosts}</div>
              </div>
              <div>
                <div className="hero-stat-label">Curated Topics</div>
                <div className="hero-stat-value">{BLOG_CATEGORIES.length} Categories</div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Featured Posts */}
      {!featuredLoading && featuredBlogs.length > 0 && (
        <section className="section-block container" aria-label="Featured posts">
          <div className="section-header">
            <div>
              <div className="section-kicker">Editors’ Selection</div>
              <h2 className="section-title">Featured Posts</h2>
            </div>
            <Link to="/explore?sort=popular" className="btn btn-ghost btn-sm">
              View Popular <FiArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div className="featured-grid">
            {leadFeatured && (
              <article className="blog-card">
                <Link to={`/blogs/${leadFeatured._id}`} className="blog-card-media">
                  {resolveMediaUrl(leadFeatured.coverImage) ? (
                    <img
                      src={resolveMediaUrl(leadFeatured.coverImage)}
                      alt={leadFeatured.title}
                    />
                  ) : (
                    <div className="blog-card-fallback">
                      <span>{leadFeatured.category}</span>
                    </div>
                  )}
                  <span className="blog-card-category-pill">{leadFeatured.category}</span>
                </Link>
                <div className="blog-card-body">
                  <div className="blog-card-meta-top">
                    <time dateTime={leadFeatured.createdAt}>
                      {formatDate(leadFeatured.createdAt)}
                    </time>
                    <span aria-hidden="true">·</span>
                    <span>{leadFeatured.readTime || 1} min read</span>
                  </div>
                  <Link to={`/blogs/${leadFeatured._id}`}>
                    <h3 className="blog-card-title" style={{ fontSize: '1.65rem' }}>
                      {leadFeatured.title}
                    </h3>
                  </Link>
                  <p className="blog-card-desc">{leadFeatured.description}</p>
                  <div className="blog-card-footer">
                    <div className="blog-card-author">
                      <Avatar
                        src={leadFeatured.author?.profileImage}
                        name={leadFeatured.author?.fullName || 'Writer'}
                        size="sm"
                      />
                      <span className="blog-card-author-name">
                        {leadFeatured.author?.fullName || leadFeatured.author?.username}
                      </span>
                    </div>
                    <Link to={`/blogs/${leadFeatured._id}`} className="blog-card-readmore">
                      Read More <FiArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            )}

            <div className="featured-stack">
              {secondaryFeatured.map((post) => (
                <article key={post._id} className="featured-side-card">
                  <Link to={`/blogs/${post._id}`} className="featured-side-media">
                    {resolveMediaUrl(post.coverImage) ? (
                      <img src={resolveMediaUrl(post.coverImage)} alt={post.title} />
                    ) : (
                      <div className="blog-card-fallback" style={{ padding: 14 }}>
                        <span style={{ fontSize: '1.1rem' }}>{post.category}</span>
                      </div>
                    )}
                  </Link>
                  <div className="featured-side-body">
                    <div>
                      <div
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          color: 'var(--accent-primary)',
                          marginBottom: 6,
                        }}
                      >
                        {post.category}
                      </div>
                      <Link to={`/blogs/${post._id}`}>
                        <h3
                          style={{
                            fontFamily: 'var(--font-serif)',
                            fontSize: '1.15rem',
                            marginBottom: 6,
                          }}
                        >
                          {post.title}
                        </h3>
                      </Link>
                      <p
                        style={{
                          fontSize: '0.86rem',
                          color: 'var(--text-secondary)',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {post.description}
                      </p>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginTop: 12,
                        fontSize: '0.8rem',
                        color: 'var(--text-muted)',
                      }}
                    >
                      <span>{post.author?.fullName || post.author?.username}</span>
                      <span>{formatDate(post.createdAt)}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Categories & Latest Posts */}
      <section className="section-block container" aria-label="Latest posts">
        <div className="section-header">
          <div>
            <div className="section-kicker">Fresh from the Community</div>
            <h2 className="section-title">Latest Posts</h2>
          </div>
          <Link to="/explore" className="btn btn-secondary btn-sm">
            Browse All Posts
          </Link>
        </div>

        <div className="category-strip" style={{ marginBottom: 28 }}>
          {['All', ...BLOG_CATEGORIES].map((category) => (
            <button
              key={category}
              type="button"
              className={`category-chip ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => handleCategorySelect(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <BlogList
          blogs={latestBlogs}
          loading={latestLoading}
          emptyTitle={
            selectedCategory === 'All'
              ? 'No blog posts published yet'
              : `No posts in ${selectedCategory} yet`
          }
          emptyDescription={
            selectedCategory === 'All'
              ? 'Create an account and publish the very first story on BLOGSPACE.'
              : 'Try another category or be the first writer to publish in this topic.'
          }
          emptyAction={
            <Link to={isAuthenticated ? '/create' : '/register'} className="btn btn-primary">
              {isAuthenticated ? 'Publish a Story' : 'Join & Publish'}
            </Link>
          }
        />

        <Pagination
          mode="loadMore"
          hasMore={hasMore}
          loadingMore={loadingMore}
          onLoadMore={handleLoadMore}
        />
      </section>
    </div>
  );
}
