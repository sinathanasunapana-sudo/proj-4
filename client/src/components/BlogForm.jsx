import { useState } from 'react';
import { FiImage, FiSave, FiSend, FiX } from 'react-icons/fi';
import { BLOG_CATEGORIES } from '../utils/constants';
import { resolveMediaUrl } from '../utils/mediaUrl';
import Loader from './Loader';
import RichTextEditor from './RichTextEditor';

function extractPlainText(html = '') {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function BlogForm({
  mode = 'create',
  initialValues = null,
  submitting = false,
  serverError = '',
  onSubmit,
  onCancel,
}) {
  const [title, setTitle] = useState(initialValues?.title || '');
  const [description, setDescription] = useState(initialValues?.description || '');
  const [content, setContent] = useState(initialValues?.content || '');
  const [category, setCategory] = useState(initialValues?.category || BLOG_CATEGORIES[0]);
  const [tagsInput, setTagsInput] = useState(
    Array.isArray(initialValues?.tags) ? initialValues.tags.join(', ') : ''
  );
  const [featured, setFeatured] = useState(Boolean(initialValues?.featured));

  const [coverFile, setCoverFile] = useState(null);
  const [existingCover, setExistingCover] = useState(initialValues?.coverImage || '');
  const [previewUrl, setPreviewUrl] = useState(
    initialValues?.coverImage ? resolveMediaUrl(initialValues.coverImage) : ''
  );
  const [removeCoverImage, setRemoveCoverImage] = useState(false);
  const [validationError, setValidationError] = useState('');

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setValidationError('Cover image must be JPG, PNG, WEBP, or GIF.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setValidationError('Cover image must be smaller than 5 MB.');
      return;
    }

    setValidationError('');
    setCoverFile(file);
    setRemoveCoverImage(false);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setCoverFile(null);
    setPreviewUrl('');
    if (existingCover) {
      setRemoveCoverImage(true);
      setExistingCover('');
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setValidationError('');

    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    const plainBody = extractPlainText(content);

    if (cleanTitle.length < 3 || cleanTitle.length > 160) {
      setValidationError('Blog title must be between 3 and 160 characters.');
      return;
    }
    if (cleanDesc.length < 10 || cleanDesc.length > 500) {
      setValidationError('Short description must be between 10 and 500 characters.');
      return;
    }
    if (plainBody.length < 20) {
      setValidationError('Blog content must contain at least 20 characters of readable text.');
      return;
    }

    const formData = new FormData();
    formData.append('title', cleanTitle);
    formData.append('description', cleanDesc);
    formData.append('content', content);
    formData.append('category', category);
    formData.append('tags', tagsInput);
    formData.append('featured', String(featured));

    if (coverFile) {
      formData.append('coverImage', coverFile);
    } else if (removeCoverImage) {
      formData.append('removeCoverImage', 'true');
    }

    onSubmit(formData);
  };

  const parsedTagsPreview = tagsInput
    .split(',')
    .map((t) => t.trim().replace(/^#+/, '').toLowerCase())
    .filter(Boolean)
    .slice(0, 10);

  const errorMessage = validationError || serverError;

  return (
    <form onSubmit={handleFormSubmit} noValidate>
      {errorMessage && <div className="alert alert-error">{errorMessage}</div>}

      <div className="form-group">
        <label htmlFor="blog-title" className="form-label">
          Blog Title
        </label>
        <input
          id="blog-title"
          type="text"
          className="form-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Write a clear, compelling headline..."
          maxLength={160}
          disabled={submitting}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="blog-description" className="form-label">
          Short Description
        </label>
        <textarea
          id="blog-description"
          className="form-textarea"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Summarize your article in one or two sentences for readers..."
          maxLength={500}
          disabled={submitting}
          required
        />
        <span className="form-hint">{description.length}/500 characters</span>
      </div>

      <div className="editor-grid-2">
        <div className="form-group">
          <label htmlFor="blog-category" className="form-label">
            Category
          </label>
          <select
            id="blog-category"
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            disabled={submitting}
          >
            {BLOG_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="blog-tags" className="form-label">
            Tags <span className="form-hint">(comma-separated, up to 10)</span>
          </label>
          <input
            id="blog-tags"
            type="text"
            className="form-input"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="react, architecture, design"
            disabled={submitting}
          />
          {parsedTagsPreview.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
              {parsedTagsPreview.map((tag) => (
                <span key={tag} className="tag-pill" style={{ fontSize: '0.76rem', padding: '3px 10px' }}>
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="blog-cover" className="form-label">
          Cover Image <span className="form-hint">(JPG, PNG, WEBP, GIF — max 5 MB)</span>
        </label>
        {previewUrl ? (
          <div className="upload-preview-box">
            <img src={previewUrl} alt="Cover preview" />
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 14px',
                background: 'var(--bg-muted)',
              }}
            >
              <label
                htmlFor="blog-cover"
                className="btn btn-secondary btn-sm"
                style={{ cursor: 'pointer' }}
              >
                Replace Image
              </label>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={handleRemoveImage}
                disabled={submitting}
              >
                <FiX size={14} /> Remove Image
              </button>
            </div>
            <input
              id="blog-cover"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleImageSelect}
              disabled={submitting}
            />
          </div>
        ) : (
          <label htmlFor="blog-cover" className="upload-dropzone" style={{ cursor: 'pointer' }}>
            <FiImage size={26} style={{ color: 'var(--accent-primary)', marginBottom: 8 }} />
            <div style={{ fontWeight: 600 }}>Click to upload a cover image</div>
            <div className="form-hint">Recommended 16:9 landscape image for best card display</div>
            <input
              id="blog-cover"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleImageSelect}
              disabled={submitting}
            />
          </label>
        )}
      </div>

      <div className="form-group">
        <label className="form-label">Blog Content</label>
        <RichTextEditor value={content} onChange={setContent} />
      </div>

      <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <input
          id="blog-featured"
          type="checkbox"
          checked={featured}
          onChange={(e) => setFeatured(e.target.checked)}
          disabled={submitting}
        />
        <label htmlFor="blog-featured" style={{ fontSize: '0.92rem', cursor: 'pointer' }}>
          Highlight as a featured story
        </label>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 12,
          marginTop: 28,
          paddingTop: 20,
          borderTop: '1px solid var(--border-light)',
          flexWrap: 'wrap',
        }}
      >
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-primary btn-lg"
          disabled={submitting}
        >
          {submitting ? (
            <Loader inline label={mode === 'edit' ? 'Saving changes...' : 'Publishing...'} />
          ) : mode === 'edit' ? (
            <>
              <FiSave size={17} /> Save Changes
            </>
          ) : (
            <>
              <FiSend size={17} /> Publish Blog
            </>
          )}
        </button>
      </div>
    </form>
  );
}
