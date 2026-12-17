import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import UniversityBrand from "../../components/common/UniversityBrand";
import { login } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";
import "./Auth.css";

function Login() {
  const navigate = useNavigate();
  const { saveAuthData } = useAuth();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    const credentials = {
      email: formData.get("email").trim(),
      password: formData.get("password"),
    };

    try {
      const response = await login(credentials);

      const { user, token } = response.data;

      saveAuthData(user, token);

      if (user.role === "ADMIN") {
        navigate("/admin-dashboard");
      } else {
        navigate("/student-dashboard");
      }
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      {/* BRAND PANEL */}
      <section className="auth-brand-panel">
        <UniversityBrand />

        <div className="auth-brand-content">
          <span className="auth-eyebrow">UNIVERSITY DIGITAL PLATFORM</span>

          <h1>
            One Platform.
            <span>Every Achievement.</span>
          </h1>

          <p>
            A unified digital space where students can manage their skills,
            experiences, and achievements, while administrators manage and
            oversee the platform.
          </p>
        </div>

        <p className="auth-panel-footer">
          Empowering students. Supporting university excellence.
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

            <h2>Sign in to your account</h2>

            <p>
              Students and administrators can access the platform using their
              university account.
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

            {error && (
              <p role="alert" className="auth-error">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="auth-submit-button"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <p className="auth-switch">
            New student?
            <Link to="/register"> Create a student account</Link>
          </p>

          <div className="auth-security-note">
            <span className="security-dot" />

            <p>
              Your dashboard is automatically determined by your account role,
              ensuring the appropriate access for students and administrators.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Login;
