import BlogCard from './BlogCard';
import EmptyState from './EmptyState';
import Loader from './Loader';

export default function BlogList({
  blogs = [],
  loading = false,
  emptyTitle = 'No blog posts published yet',
  emptyDescription = 'Be the first writer to share a story on BLOGSPACE.',
  emptyAction = null,
}) {
  if (loading) {
    return <Loader label="Fetching stories..." />;
  }

  if (!blogs.length) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="blog-grid">
      {blogs.map((blog) => (
        <BlogCard key={blog._id} blog={blog} />
      ))}
    </div>
  );
}
