import { Link } from 'react-router-dom';
import { BLOG_CATEGORIES } from '../utils/constants';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand-logo">
              <span className="brand-mark" aria-hidden="true">B</span>
              <span>BLOGSPACE</span>
            </Link>
            <p className="footer-tagline">
              An editorial publishing platform crafted for thoughtful essays, engineering stories,
              design craft, and curious readers.
            </p>
          </div>

          <div>
            <h4 className="footer-heading">Platform</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/explore">Explore Blogs</Link></li>
              <li><Link to="/search">Search Articles</Link></li>
              <li><Link to="/about">About BLOGSPACE</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Topics</h4>
            <ul className="footer-links">
              {BLOG_CATEGORIES.slice(0, 5).map((cat) => (
                <li key={cat}>
                  <Link to={`/explore?category=${encodeURIComponent(cat)}`}>{cat}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Writers</h4>
            <ul className="footer-links">
              <li><Link to="/create">Write a Story</Link></li>
              <li><Link to="/my-blogs">Manage My Blogs</Link></li>
              <li><Link to="/profile">Author Profile</Link></li>
              <li><Link to="/register">Join BLOGSPACE</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {currentYear} BLOGSPACE. Built on the MERN stack.</span>
          <span>Thoughtful publishing for independent writers.</span>
        </div>
      </div>
    </footer>
  );
}
