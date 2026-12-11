import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiEye, FiEyeOff, FiUpload, FiX } from 'react-icons/fi';
import Loader from '../components/Loader';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';

export default function Register() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [profileImage, setProfileImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setError('Please choose a JPG, PNG, WEBP, or GIF image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Profile image must be smaller than 5 MB.');
      return;
    }

    setError('');
    setProfileImage(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setProfileImage(null);
    setPreviewUrl('');
  };

  const validate = () => {
    if (form.fullName.trim().length < 2) {
      return 'Full name must be at least 2 characters.';
    }
    if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(form.username.trim())) {
      return 'Username must be 3–30 characters (letters, numbers, _, ., or -).';
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (form.password.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    if (form.password !== form.confirmPassword) {
      return 'Passwords do not match.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('fullName', form.fullName.trim());
      formData.append('username', form.username.trim().toLowerCase());
      formData.append('email', form.email.trim().toLowerCase());
      formData.append('password', form.password);
      formData.append('confirmPassword', form.confirmPassword);
      if (profileImage) {
        formData.append('profileImage', profileImage);
      }

      const data = await register(formData);
      showToast(`Welcome to BLOGSPACE, ${data.user.fullName}!`, 'success');
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed. Please check your details.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page container">
      <div className="auth-card" style={{ maxWidth: 520 }}>
        <div className="auth-header">
          <h1>Create your account</h1>
          <p>Join BLOGSPACE to publish articles, build your reader profile, and join discussions.</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="reg-fullName" className="form-label">Full Name</label>
            <input
              id="reg-fullName"
              name="fullName"
              type="text"
              className="form-input"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Maya Lin"
              disabled={loading}
              required
            />
          </div>

          <div className="editor-grid-2">
            <div className="form-group">
              <label htmlFor="reg-username" className="form-label">Username</label>
              <input
                id="reg-username"
                name="username"
                type="text"
                className="form-input"
                value={form.username}
                onChange={handleChange}
                placeholder="mayalin"
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-email" className="form-label">Email</label>
              <input
                id="reg-email"
                name="email"
                type="email"
                className="form-input"
                value={form.email}
                onChange={handleChange}
                placeholder="maya@example.com"
                disabled={loading}
                required
              />
            </div>
          </div>

          <div className="editor-grid-2">
            <div className="form-group">
              <label htmlFor="reg-password" className="form-label">Password</label>
              <div className="password-field-wrap">
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  style={{ paddingRight: 40 }}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min. 6 characters"
                  disabled={loading}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FiEyeOff size={17} /> : <FiEye size={17} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="reg-confirmPassword" className="form-label">Confirm Password</label>
              <input
                id="reg-confirmPassword"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Repeat password"
                disabled={loading}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="reg-avatar" className="form-label">
              Profile Image <span className="form-hint">(Optional, max 5 MB)</span>
            </label>
            {previewUrl ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <img
                  src={previewUrl}
                  alt="Profile preview"
                  className="avatar avatar-lg"
                  style={{ width: 64, height: 64 }}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={clearImage}
                >
                  <FiX size={14} /> Remove photo
                </button>
              </div>
            ) : (
              <label htmlFor="reg-avatar" className="upload-dropzone" style={{ cursor: 'pointer', padding: 16 }}>
                <FiUpload size={18} style={{ marginBottom: 6, color: 'var(--accent-primary)' }} />
                <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>Upload a profile picture</div>
                <div className="form-hint">JPG, PNG, WEBP, or GIF</div>
                <input
                  id="reg-avatar"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleImageChange}
                  disabled={loading}
                />
              </label>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: 6 }}
            disabled={loading}
          >
            {loading ? <Loader inline label="Creating account..." /> : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
