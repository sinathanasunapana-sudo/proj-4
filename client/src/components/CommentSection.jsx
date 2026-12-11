import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMessageSquare, FiSend, FiTrash2 } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import {
  createComment,
  deleteComment,
  fetchCommentsByBlog,
} from '../services/commentService';
import { formatRelativeDate } from '../utils/formatDate';
import Avatar from './Avatar';
import EmptyState from './EmptyState';
import Loader from './Loader';

export default function CommentSection({ blogId, blogAuthorId, onCountChange }) {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadComments() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchCommentsByBlog(blogId);
        if (active) {
          setComments(data.comments || []);
          onCountChange?.((data.comments || []).length);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Unable to load comments.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    if (blogId) {
      loadComments();
    }
    return () => {
      active = false;
    };
  }, [blogId, onCountChange]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Please write a comment before posting.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const data = await createComment({ blogId, text: trimmed });
      const nextComments = [data.comment, ...comments];
      setComments(nextComments);
      setText('');
      onCountChange?.(nextComments.length);
      showToast('Comment posted.', 'success');
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to post comment.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    setDeletingId(commentId);
    try {
      await deleteComment(commentId);
      const nextComments = comments.filter((c) => c._id !== commentId);
      setComments(nextComments);
      onCountChange?.(nextComments.length);
      showToast('Comment removed.', 'success');
    } catch (err) {
      showToast(getErrorMessage(err, 'Unable to delete comment.'), 'error');
    } finally {
      setDeletingId('');
    }
  };

  return (
    <section className="comments-section" id="comments" aria-label="Comments">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <FiMessageSquare size={20} style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem' }}>
          Responses ({comments.length})
        </h2>
      </div>

      {isAuthenticated ? (
        <form onSubmit={handleSubmit} style={{ marginBottom: 28 }}>
          <div className="form-group" style={{ marginBottom: 12 }}>
            <label htmlFor="comment-input" className="form-label">
              Join the conversation as {user.fullName}
            </label>
            <textarea
              id="comment-input"
              className="form-textarea"
              rows={3}
              maxLength={1000}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Share a thoughtful response..."
              disabled={submitting}
            />
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="form-hint">{text.length}/1000 characters</span>
            <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
              {submitting ? (
                <Loader inline label="Posting..." />
              ) : (
                <>
                  <FiSend size={14} aria-hidden="true" /> Post Comment
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        <div
          className="comment-card"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 28,
            background: 'var(--bg-muted)',
          }}
        >
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
            Sign in to share your thoughts with the author and community.
          </span>
          <Link to="/login" className="btn btn-primary btn-sm">
            Sign In to Comment
          </Link>
        </div>
      )}

      {loading ? (
        <Loader label="Loading comments..." />
      ) : comments.length === 0 ? (
        <EmptyState
          icon={<FiMessageSquare />}
          title="No comments yet"
          description="Start the discussion by sharing your perspective above."
        />
      ) : (
        <div>
          {comments.map((comment) => {
            const commenter = comment.user || {};
            const isCommentOwner = user && commenter._id === user._id;
            const isPostAuthor = user && blogAuthorId === user._id;
            const canDelete = isCommentOwner || isPostAuthor;

            return (
              <article key={comment._id} className="comment-card">
                <div className="comment-header">
                  <div className="comment-user">
                    <Avatar
                      src={commenter.profileImage}
                      name={commenter.fullName || commenter.username || 'Reader'}
                      size="md"
                    />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                        {commenter.fullName || commenter.username || 'Reader'}
                        {blogAuthorId && commenter._id === blogAuthorId && (
                          <span
                            style={{
                              marginLeft: 8,
                              fontSize: '0.72rem',
                              padding: '2px 8px',
                              borderRadius: 999,
                              background: 'var(--accent-primary-soft)',
                              color: 'var(--accent-primary)',
                            }}
                          >
                            Author
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {commenter.username ? `@${commenter.username} · ` : ''}
                        {formatRelativeDate(comment.createdAt)}
                      </div>
                    </div>
                  </div>

                  {canDelete && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleDelete(comment._id)}
                      disabled={deletingId === comment._id}
                      title={
                        !isCommentOwner && isPostAuthor
                          ? 'Moderate comment as post author'
                          : 'Delete comment'
                      }
                      style={{ color: 'var(--danger)' }}
                    >
                      <FiTrash2 size={14} aria-hidden="true" />
                      {deletingId === comment._id ? 'Removing...' : 'Delete'}
                    </button>
                  )}
                </div>
                <p className="comment-body">{comment.text}</p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
