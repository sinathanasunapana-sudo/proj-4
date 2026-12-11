import { FiCalendar, FiFileText } from 'react-icons/fi';
import Avatar from './Avatar';
import { formatDate } from '../utils/formatDate';

export default function ProfileCard({ user, totalBlogs = 0, action = null }) {
  if (!user) return null;

  return (
    <section className="profile-banner" aria-label="User profile">
      <div className="profile-identity">
        <Avatar src={user.profileImage} name={user.fullName || user.username} size="lg" />
        <div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', marginBottom: 4 }}>
            {user.fullName}
          </h1>
          <p style={{ color: 'var(--accent-primary)', fontWeight: 600, fontSize: '0.95rem' }}>
            @{user.username}
          </p>
          <p style={{ color: 'var(--text-secondary)', marginTop: 10, maxWidth: 560 }}>
            {user.bio || 'Independent writer sharing ideas, stories, and perspectives on BLOGSPACE.'}
          </p>
          <div className="profile-meta-list">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <FiCalendar size={14} aria-hidden="true" />
              Joined {formatDate(user.createdAt)}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <FiFileText size={14} aria-hidden="true" />
              {totalBlogs} {totalBlogs === 1 ? 'Published Blog' : 'Published Blogs'}
            </span>
          </div>
        </div>
      </div>

      {action && <div>{action}</div>}
    </section>
  );
}
