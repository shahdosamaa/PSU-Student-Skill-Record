import { Link } from "react-router-dom";
import UniversityBrand from "../../components/common/UniversityBrand";
import "./Auth.css";

function Login() {
  function handleSubmit(event) {
    event.preventDefault();
    // Backend authentication will be connected later.
  }

  return (
    <main className="auth-page">
      {/* BRAND PANEL */}
      <section className="auth-brand-panel">
        <UniversityBrand />

        <div className="auth-brand-content">
          <span className="auth-eyebrow">STUDENT SKILL RECORD</span>

          <h1>
            Your Journey.
            <span>Your Achievements.</span>
          </h1>

          <p>
            Your university experience goes beyond grades. Keep your skills,
            experiences, and achievements organized in one digital record.
          </p>
        </div>

        <p className="auth-panel-footer">
          Build your university journey — one achievement at a time.
        </p>
      </section>

      {/* LOGIN FORM PANEL */}
      <section className="auth-form-panel">
        <div className="auth-form-container">
          <Link to="/" className="auth-back-link">
            ← Back to Home
          </Link>

          <div className="auth-heading">
            <span className="auth-eyebrow">WELCOME BACK</span>
            <h2>Log in to your account</h2>
            <p>
              Enter your account details to access your Student Skill Record.
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="email">University Email</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your university email"
                autoComplete="username"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" className="auth-submit-button">
              Log In <span>→</span>
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account?
            <Link to="/register"> Create an account</Link>
          </p>

          <div className="auth-security-note">
            <span className="security-dot" />
            <p>
              Your information is handled through a structured and controlled
              student record.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Login;
