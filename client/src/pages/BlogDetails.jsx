import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiClock, FiEdit2, FiEye, FiTrash2 } from 'react-icons/fi';
import Avatar from '../components/Avatar';
import BlogList from '../components/BlogList';
import CommentSection from '../components/CommentSection';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { deleteBlog, fetchBlogById } from '../services/blogService';
import { formatDate } from '../utils/formatDate';
import { resolveMediaUrl } from '../utils/mediaUrl';

export default function BlogDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [blog, setBlog] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [commentCount, setCommentCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadArticle() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchBlogById(id);
        if (active) {
          setBlog(data.blog);
          setRelatedPosts(data.relatedPosts || []);
          setCommentCount(data.commentCount || 0);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Unable to load this blog post.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadArticle();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      active = false;
    };
  }, [id]);

  const handleCountChange = useCallback((count) => {
    setCommentCount(count);
  }, []);

  const handleDeletePost = async () => {
    setDeleting(true);
    try {
      await deleteBlog(blog._id);
      showToast('Blog post deleted.', 'success');
      setConfirmOpen(false);
      navigate('/my-blogs', { replace: true });
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to delete blog post.'), 'error');
      setDeleting(false);
    }
  };

  if (loading) {
    return <Loader label="Loading article..." />;
  }

  if (error || !blog) {
    return (
      <div className="container" style={{ paddingTop: 56 }}>
        <EmptyState
          title="Blog post unavailable"
          description={error || 'This post could not be found.'}
          action={
            <Link to="/" className="btn btn-primary">
              Back to Home
            </Link>
          }
        />
      </div>
    );
  }

  const author = blog.author || {};
  const isOwner = Boolean(user && author._id && user._id === author._id);
  const coverUrl = resolveMediaUrl(blog.coverImage);

  return (
    <article>
      <div className="container-narrow article-header">
        <Link
          to="/explore"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.88rem',
            color: 'var(--text-muted)',
            marginBottom: 20,
          }}
        >
          <FiArrowLeft size={15} /> Back to all stories
        </Link>

        <div>
          <Link
            to={`/explore?category=${encodeURIComponent(blog.category)}`}
            className="article-category"
          >
            {blog.category}
          </Link>
        </div>

        <h1 className="article-title">{blog.title}</h1>
        <p className="article-subtitle">{blog.description}</p>

        <div className="article-author-bar">
          <div className="article-author-meta">
            <Link to={author.username ? `/author/${author.username}` : '#'}>
              <Avatar
                src={author.profileImage}
                name={author.fullName || author.username || 'Writer'}
                size="md"
              />
            </Link>
            <div>
              <Link
                to={author.username ? `/author/${author.username}` : '#'}
                className="article-author-name"
              >
                {author.fullName || author.username || 'BLOGSPACE Writer'}
              </Link>
              <div className="article-author-sub">
                {author.username ? `@${author.username} · ` : ''}
                Published {formatDate(blog.createdAt)} ·{' '}
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <FiClock size={12} /> {blog.readTime || 1} min read
                </span>{' '}
                ·{' '}
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <FiEye size={12} /> {blog.views || 0} views
                </span>{' '}
                · {commentCount} {commentCount === 1 ? 'comment' : 'comments'}
              </div>
            </div>
          </div>

          {isOwner && (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to={`/edit/${blog._id}`} className="btn btn-secondary btn-sm">
                <FiEdit2 size={14} /> Edit
              </Link>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => setConfirmOpen(true)}
              >
                <FiTrash2 size={14} /> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {coverUrl && (
        <div className="article-cover">
          <img src={coverUrl} alt={blog.title} />
        </div>
      )}

      <div className="container-narrow">
        <div
          className="article-prose"
          dangerouslySetInnerHTML={{ __html: blog.content }}
        />

        {blog.tags?.length > 0 && (
          <div className="article-tags" aria-label="Post tags">
            {blog.tags.map((tag) => (
              <Link
                key={tag}
                to={`/explore?tag=${encodeURIComponent(tag)}`}
                className="tag-pill"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        <CommentSection
          blogId={blog._id}
          blogAuthorId={author._id}
          onCountChange={handleCountChange}
        />
      </div>

      {relatedPosts.length > 0 && (
        <section className="container" style={{ marginTop: 64 }}>
          <div className="section-header">
            <div>
              <div className="section-kicker">Keep Reading</div>
              <h2 className="section-title">Related Posts</h2>
            </div>
          </div>
          <BlogList blogs={relatedPosts} />
        </section>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Delete Blog Post"
        message="Are you sure you want to permanently delete this post and all of its comments?"
        confirmLabel="Yes, Delete Post"
        loading={deleting}
        onConfirm={handleDeletePost}
        onCancel={() => setConfirmOpen(false)}
      />
    </article>
  );
}
