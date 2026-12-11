import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiEdit3, FiSave, FiUpload, FiX } from 'react-icons/fi';
import Avatar from '../components/Avatar';
import BlogList from '../components/BlogList';
import Loader from '../components/Loader';
import ProfileCard from '../components/ProfileCard';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { fetchMyProfile, fetchUserBlogs, updateMyProfile } from '../services/userService';
import { resolveMediaUrl } from '../utils/mediaUrl';

export default function Profile() {
  const { user, updateAuthUser } = useAuth();
  const { showToast } = useToast();

  const [profileUser, setProfileUser] = useState(user);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(
    user?.profileImage ? resolveMediaUrl(user.profileImage) : ''
  );
  const [removeProfileImage, setRemoveProfileImage] = useState(false);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadProfileAndBlogs() {
      setLoading(true);
      setError('');
      try {
        const profileData = await fetchMyProfile();
        const currentUser = profileData.user;
        const blogsData = await fetchUserBlogs(currentUser._id);

        if (active) {
          setProfileUser(currentUser);
          setFullName(currentUser.fullName || '');
          setUsername(currentUser.username || '');
          setBio(currentUser.bio || '');
          setAvatarPreview(
            currentUser.profileImage ? resolveMediaUrl(currentUser.profileImage) : ''
          );
          setBlogs(blogsData.blogs || []);
          updateAuthUser(currentUser);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, 'Failed to load profile data.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfileAndBlogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setError('Profile picture must be JPG, PNG, WEBP, or GIF.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Profile picture must be smaller than 5 MB.');
      return;
    }

    setError('');
    setAvatarFile(file);
    setRemoveProfileImage(false);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleRemoveAvatar = () => {
    setAvatarFile(null);
    setAvatarPreview('');
    setRemoveProfileImage(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(username.trim())) {
      setError('Username must be 3–30 characters (letters, numbers, _, ., or -).');
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('fullName', fullName.trim());
      formData.append('username', username.trim().toLowerCase());
      formData.append('bio', bio.trim());
      if (avatarFile) {
        formData.append('profileImage', avatarFile);
      } else if (removeProfileImage) {
        formData.append('removeProfileImage', 'true');
      }

      const data = await updateMyProfile(formData);
      setProfileUser(data.user);
      updateAuthUser(data.user);
      setAvatarFile(null);
      setRemoveProfileImage(false);
      setAvatarPreview(data.user.profileImage ? resolveMediaUrl(data.user.profileImage) : '');
      setEditing(false);
      showToast('Profile updated successfully.', 'success');

      // Refresh author snapshots on published blogs list
      const blogsData = await fetchUserBlogs(data.user._id);
      setBlogs(blogsData.blogs || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader label="Loading your profile..." />;
  }

  return (
    <div className="container" style={{ paddingTop: 44 }}>
      <ProfileCard
        user={profileUser}
        totalBlogs={blogs.length}
        action={
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setEditing((prev) => !prev);
                setError('');
              }}
            >
              {editing ? 'Close Editor' : 'Edit Profile'}
            </button>
            <Link to="/create" className="btn btn-primary">
              <FiEdit3 size={15} /> New Blog
            </Link>
          </div>
        }
      />

      {editing && (
        <section
          className="editor-shell"
          style={{ maxWidth: '100%', marginBottom: 40 }}
          aria-label="Edit profile settings"
        >
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.55rem', marginBottom: 18 }}>
            Update Profile Details
          </h2>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSave}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                flexWrap: 'wrap',
                marginBottom: 22,
              }}
            >
              <Avatar
                src={avatarPreview}
                name={fullName || username}
                size="lg"
              />
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <label
                  htmlFor="profile-avatar-input"
                  className="btn btn-secondary btn-sm"
                  style={{ cursor: 'pointer' }}
                >
                  <FiUpload size={14} /> Upload Photo
                </label>
                {avatarPreview && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={handleRemoveAvatar}
                  >
                    <FiX size={14} /> Remove
                  </button>
                )}
                <input
                  id="profile-avatar-input"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleFileChange}
                />
              </div>
            </div>

            <div className="editor-grid-2">
              <div className="form-group">
                <label htmlFor="prof-fullName" className="form-label">Full Name</label>
                <input
                  id="prof-fullName"
                  type="text"
                  className="form-input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="prof-username" className="form-label">Username</label>
                <input
                  id="prof-username"
                  type="text"
                  className="form-input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="prof-bio" className="form-label">Biography</label>
              <textarea
                id="prof-bio"
                className="form-textarea"
                rows={3}
                maxLength={500}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell readers a bit about your background and what you write about..."
              />
              <span className="form-hint">{bio.length}/500 characters</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setEditing(false)}
                disabled={saving}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? (
                  <Loader inline label="Saving..." />
                ) : (
                  <>
                    <FiSave size={15} /> Save Profile
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      )}

      <section aria-label="Published blogs by user">
        <div className="section-header">
          <div>
            <div className="section-kicker">Your Portfolio</div>
            <h2 className="section-title">Published Blogs ({blogs.length})</h2>
          </div>
          <Link to="/my-blogs" className="btn btn-secondary btn-sm">
            Manage Blogs
          </Link>
        </div>

        <BlogList
          blogs={blogs}
          emptyTitle="You haven’t published any blogs yet"
          emptyDescription="Share your first article with the BLOGSPACE community."
          emptyAction={
            <Link to="/create" className="btn btn-primary">
              Write Your First Blog
            </Link>
          }
        />
      </section>
    </div>
  );
}
