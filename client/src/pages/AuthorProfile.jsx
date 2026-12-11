import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import BlogList from '../components/BlogList';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import ProfileCard from '../components/ProfileCard';
import { getErrorMessage } from '../services/api';
import { fetchPublicProfile, fetchUserBlogs } from '../services/userService';

export default function AuthorProfile() {
  const { username } = useParams();

  const [author, setAuthor] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadAuthor() {
      setLoading(true);
      setError('');
      try {
        const profileData = await fetchPublicProfile(username);
        const blogsData = await fetchUserBlogs(profileData.user._id);
        if (active) {
          setAuthor(profileData.user);
          setBlogs(blogsData.blogs || []);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Author profile could not be loaded.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAuthor();
    return () => {
      active = false;
    };
  }, [username]);

  if (loading) {
    return <Loader label="Loading author profile..." />;
  }

  if (error || !author) {
    return (
      <div className="container" style={{ paddingTop: 56 }}>
        <EmptyState
          title="Author not found"
          description={error || 'We could not find a writer with that username.'}
          action={
            <Link to="/explore" className="btn btn-primary">
              Explore Stories
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: 44 }}>
      <ProfileCard user={author} totalBlogs={blogs.length} />

      <div className="section-header">
        <div>
          <div className="section-kicker">Author Archive</div>
          <h2 className="section-title">Stories by {author.fullName}</h2>
        </div>
      </div>

      <BlogList
        blogs={blogs}
        emptyTitle="No published stories yet"
        emptyDescription={`${author.fullName} hasn’t published any articles yet.`}
      />
    </div>
  );
}
