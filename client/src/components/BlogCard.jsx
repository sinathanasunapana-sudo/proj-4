import { Link } from 'react-router-dom';
import { FiArrowRight, FiClock } from 'react-icons/fi';
import Avatar from './Avatar';
import { formatDate } from '../utils/formatDate';
import { resolveMediaUrl } from '../utils/mediaUrl';

export default function BlogCard({ blog }) {
  const coverUrl = resolveMediaUrl(blog.coverImage);
  const authorName = blog.author?.fullName || blog.author?.username || 'BLOGSPACE Writer';
  const authorHandle = blog.author?.username;

  return (
    <article className="blog-card">
      <Link to={`/blogs/${blog._id}`} className="blog-card-media" aria-label={blog.title}>
        {coverUrl ? (
          <img src={coverUrl} alt={blog.title} loading="lazy" />
        ) : (
          <div className="blog-card-fallback">
            <span>{blog.category || 'Editorial'}</span>
          </div>
        )}
        {blog.category && (
          <span className="blog-card-category-pill">{blog.category}</span>
        )}
      </Link>

      <div className="blog-card-body">
        <div className="blog-card-meta-top">
          <time dateTime={blog.createdAt}>{formatDate(blog.createdAt)}</time>
          <span aria-hidden="true">·</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <FiClock size={12} aria-hidden="true" />
            {blog.readTime || 1} min read
          </span>
        </div>

        <Link to={`/blogs/${blog._id}`}>
          <h3 className="blog-card-title">{blog.title}</h3>
        </Link>

        <p className="blog-card-desc">{blog.description}</p>

        <div className="blog-card-footer">
          {authorHandle ? (
            <Link to={`/author/${authorHandle}`} className="blog-card-author">
              <Avatar src={blog.author?.profileImage} name={authorName} size="sm" />
              <span className="blog-card-author-name">{authorName}</span>
            </Link>
          ) : (
            <div className="blog-card-author">
              <Avatar src={blog.author?.profileImage} name={authorName} size="sm" />
              <span className="blog-card-author-name">{authorName}</span>
            </div>
          )}

          <Link to={`/blogs/${blog._id}`} className="blog-card-readmore">
            Read More <FiArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
