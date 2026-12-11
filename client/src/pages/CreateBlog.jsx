import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BlogForm from '../components/BlogForm';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { createBlog } from '../services/blogService';

export default function CreateBlog() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async (formData) => {
    setSubmitting(true);
    setError('');
    try {
      const data = await createBlog(formData);
      showToast('Blog post published!', 'success');
      navigate(`/blogs/${data.blog._id}`);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to publish blog post.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="editor-page container">
      <div className="editor-shell">
        <div style={{ marginBottom: 28 }}>
          <div className="section-kicker">Editorial Studio</div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.1rem' }}>
            Write a New Blog Post
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
            Craft your headline, upload a cover image, and format your story for readers.
          </p>
        </div>

        <BlogForm
          mode="create"
          submitting={submitting}
          serverError={error}
          onSubmit={handleCreate}
          onCancel={() => navigate(-1)}
        />
      </div>
    </div>
  );
}
