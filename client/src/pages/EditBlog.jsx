import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import BlogForm from '../components/BlogForm';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { fetchBlogById, updateBlog } from '../services/blogService';

export default function EditBlog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadPost() {
      setLoading(true);
      setLoadError('');
      try {
        const data = await fetchBlogById(id, { noView: true });
        if (active) {
          setBlog(data.blog);
        }
      } catch (err) {
        if (active) {
          setLoadError(getErrorMessage(err, 'Unable to load blog post for editing.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadPost();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <Loader label="Loading article editor..." />;
  }

  if (loadError || !blog) {
    return (
      <div className="container" style={{ paddingTop: 48 }}>
        <EmptyState
          title="Could not open blog post"
          description={loadError || 'This post may have been deleted.'}
          action={
            <Link to="/my-blogs" className="btn btn-primary">
              Back to My Blogs
            </Link>
          }
        />
      </div>
    );
  }

  const isOwner = user && blog.author?._id === user._id;
  if (!isOwner) {
    return (
      <div className="container" style={{ paddingTop: 48 }}>
        <EmptyState
          title="Unauthorized Access"
          description="Only the author of this blog post can edit its contents."
          action={
            <Link to={`/blogs/${blog._id}`} className="btn btn-primary">
              Back to Story
            </Link>
          }
        />
      </div>
    );
  }

  const handleUpdate = async (formData) => {
    setSubmitting(true);
    setSubmitError('');
    try {
      await updateBlog(blog._id, formData);
      showToast('Blog post updated successfully.', 'success');
      navigate(`/blogs/${blog._id}`);
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'Failed to update blog post.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="editor-page container">
      <div className="editor-shell">
        <div style={{ marginBottom: 28 }}>
          <div className="section-kicker">Edit Story</div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.1rem' }}>
            Update Blog Post
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
            Refine your title, update tags, replace the cover photo, or revise your content.
          </p>
        </div>

        <BlogForm
          mode="edit"
          initialValues={blog}
          submitting={submitting}
          serverError={submitError}
          onSubmit={handleUpdate}
          onCancel={() => navigate(`/blogs/${blog._id}`)}
        />
      </div>
    </div>
  );
}
