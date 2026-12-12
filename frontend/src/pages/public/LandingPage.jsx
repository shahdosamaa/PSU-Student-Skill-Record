import { Link } from "react-router-dom";
import "./LandingPage.css";

function LandingPage() {
  return (
    <main className="landing-page">
      <nav className="navbar">
        <Link to="/" className="logo">
          Student<span>Skill</span>Record
        </Link>

        <div className="nav-links">
          <Link to="/login" className="login-link">
            Log In
          </Link>

          <Link to="/register" className="nav-button">
            Get Started
          </Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">YOUR JOURNEY. YOUR ACHIEVEMENTS.</span>

          <h1>
            Build Your University Journey.
            <span> One Achievement at a Time.</span>
          </h1>

          <p>
            Keep all your skills, courses, experiences, and achievements in one
            organized digital record. Showcase your growth and build your
            professional profile.
          </p>

          <div className="hero-actions">
            <Link to="/register" className="primary-button">
              Create Your Record
            </Link>

            <Link to="/login" className="secondary-button">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="section-heading">
          <span>YOUR DIGITAL RECORD</span>
          <h2>Everything That Makes You, You.</h2>
          <p>
            Organize your university journey and keep track of your professional
            development.
          </p>
        </div>

        <div className="feature-grid">
          <article className="feature-card">
            <div className="feature-icon">✦</div>
            <h3>Skills</h3>
            <p>Document your technical and soft skills.</p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">▤</div>
            <h3>Experiences</h3>
            <p>Record your courses, training, and projects.</p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">🏆</div>
            <h3>Achievements</h3>
            <p>Showcase your awards and competitions.</p>
          </article>
        </div>
      </section>

      <footer className="footer">
        <p>Student Skill Record © 2026</p>
        <p>Build Your University Journey — One Achievement at a Time.</p>
      </footer>
    </main>
  );
}

export default LandingPage;
