import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiEdit2, FiEdit3, FiExternalLink, FiFileText, FiTrash2 } from 'react-icons/fi';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { deleteBlog } from '../services/blogService';
import { fetchUserBlogs } from '../services/userService';
import { formatDate } from '../utils/formatDate';
import { resolveMediaUrl } from '../utils/mediaUrl';

export default function MyBlogs() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadMyBlogs() {
      if (!user?._id) return;
      setLoading(true);
      setError('');
      try {
        const data = await fetchUserBlogs(user._id);
        if (active) {
          setBlogs(data.blogs || []);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Unable to load your blog posts.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadMyBlogs();
    return () => {
      active = false;
    };
  }, [user?._id]);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteBlog(pendingDelete._id);
      setBlogs((prev) => prev.filter((item) => item._id !== pendingDelete._id));
      showToast('Blog post deleted successfully.', 'success');
      setPendingDelete(null);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete blog post.'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: 44 }}>
      <div className="section-header">
        <div>
          <div className="section-kicker">Writer Dashboard</div>
          <h1 className="section-title">My Blogs ({blogs.length})</h1>
        </div>
        <Link to="/create" className="btn btn-primary">
          <FiEdit3 size={16} /> Create New Blog
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <Loader label="Loading your blogs..." />
      ) : blogs.length === 0 ? (
        <EmptyState
          icon={<FiFileText />}
          title="No personal blogs yet"
          description="You haven’t published any stories yet. Start writing your first piece today."
          action={
            <Link to="/create" className="btn btn-primary">
              Create Your First Blog
            </Link>
          }
        />
      ) : (
        <div>
          {blogs.map((blog) => {
            const coverUrl = resolveMediaUrl(blog.coverImage);
            return (
              <article key={blog._id} className="my-blog-row">
                <div className="my-blog-thumb">
                  {coverUrl ? (
                    <img src={coverUrl} alt={blog.title} />
                  ) : (
                    <div className="blog-card-fallback" style={{ padding: 12 }}>
                      <span style={{ fontSize: '1rem' }}>{blog.category}</span>
                    </div>
                  )}
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      fontSize: '0.8rem',
                      color: 'var(--text-muted)',
                      marginBottom: 6,
                    }}
                  >
                    <span
                      style={{
                        color: 'var(--accent-primary)',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                      }}
                    >
                      {blog.category}
                    </span>
                    <span>·</span>
                    <time dateTime={blog.createdAt}>{formatDate(blog.createdAt)}</time>
                    <span>·</span>
                    <span>{blog.views || 0} views</span>
                  </div>

                  <Link to={`/blogs/${blog._id}`}>
                    <h2
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: '1.35rem',
                        marginBottom: 6,
                      }}
                    >
                      {blog.title}
                    </h2>
                  </Link>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                    {blog.description}
                  </p>
                </div>

                <div className="my-blog-actions">
                  <Link to={`/blogs/${blog._id}`} className="btn btn-secondary btn-sm">
                    <FiExternalLink size={14} /> View
                  </Link>
                  <Link to={`/edit/${blog._id}`} className="btn btn-secondary btn-sm">
                    <FiEdit2 size={14} /> Edit
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => setPendingDelete(blog)}
                  >
                    <FiTrash2 size={14} /> Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Blog Post"
        message={`Are you sure you want to delete "${pendingDelete?.title}"? This will also remove all associated comments.`}
        confirmLabel="Delete Post"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
