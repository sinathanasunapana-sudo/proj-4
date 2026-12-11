import { Link } from 'react-router-dom';
import { FiEdit3, FiLayers, FiMessageCircle } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

export default function About() {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      <section className="about-hero">
        <div className="container-narrow">
          <div className="section-kicker">About BLOGSPACE</div>
          <h1 className="hero-title" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)' }}>
            An independent home for long-form writing and thoughtful conversation.
          </h1>
          <p className="hero-subtitle" style={{ marginBottom: 0 }}>
            BLOGSPACE is built for writers, engineers, designers, and curious readers who value
            clarity over clutter. Every story is published directly to our community archive with
            structured editorial formatting, topic discovery, and open discussion.
          </p>
        </div>
      </section>

      <section className="container" style={{ paddingTop: 48 }}>
        <div className="about-features-grid">
          <div className="about-feature-card">
            <FiEdit3 size={24} style={{ color: 'var(--accent-primary)', marginBottom: 14 }} />
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', marginBottom: 8 }}>
              Distraction-Free Publishing
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
              Compose rich stories with headings, lists, blockquotes, code blocks, and custom cover
              photography in a clean editorial workspace.
            </p>
          </div>

          <div className="about-feature-card">
            <FiLayers size={24} style={{ color: 'var(--accent-secondary)', marginBottom: 14 }} />
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', marginBottom: 8 }}>
              Topic & Author Discovery
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
              Search across titles, descriptions, full text, categories, tags, and author names to
              find exactly what sparks your curiosity.
            </p>
          </div>

          <div className="about-feature-card">
            <FiMessageCircle size={24} style={{ color: 'var(--accent-primary)', marginBottom: 14 }} />
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', marginBottom: 8 }}>
              Constructive Dialogue
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
              Readers can share thoughtful responses while authors retain full moderation control
              over discussions on their published work.
            </p>
          </div>
        </div>

        <div
          style={{
            marginTop: 48,
            padding: '36px 28px',
            background: 'var(--bg-muted)',
            borderRadius: 'var(--radius-lg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 20,
          }}
        >
          <div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.7rem', marginBottom: 6 }}>
              Ready to share your next idea?
            </h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              Join BLOGSPACE today and start building your personal publication.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <Link to="/explore" className="btn btn-secondary">
              Explore Stories
            </Link>
            <Link to={isAuthenticated ? '/create' : '/register'} className="btn btn-primary">
              {isAuthenticated ? 'Create Blog' : 'Get Started'}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
