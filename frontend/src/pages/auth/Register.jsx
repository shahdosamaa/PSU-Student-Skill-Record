import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import UniversityBrand from "../../components/common/UniversityBrand";
import { register } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";
import "./Auth.css";

function Register() {
  const navigate = useNavigate();
  const { saveAuthData } = useAuth();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await register({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      const { user, token } = response.data;

      saveAuthData(user, token);

      navigate("/student-dashboard");
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page register-page">
      {/* BRAND PANEL */}
      <section className="auth-brand-panel">
        <UniversityBrand />

        <div className="auth-brand-content">
          <span className="auth-eyebrow">START YOUR JOURNEY</span>

          <h1>
            Your Story.
            <span>Your Skills.</span>
            <span>Your Future.</span>
          </h1>

          <p>
            Create your student account and start documenting the experiences
            and achievements that shape your university journey.
          </p>
        </div>

        <p className="auth-panel-footer">
          Build your university journey — one achievement at a time.
        </p>
      </section>

      {/* REGISTER FORM PANEL */}
      <section className="auth-form-panel register-form-panel">
        <div className="auth-form-container register-form-container">
          <Link to="/" className="auth-back-link">
            ← Back to Home
          </Link>

          <div className="auth-heading">
            <span className="auth-eyebrow">CREATE YOUR ACCOUNT</span>
            <h2>Join Student Skill Record</h2>
            <p>Enter your details to create your personal student account.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="registerEmail">University Email</label>
              <input
                id="registerEmail"
                name="email"
                type="email"
                placeholder="Enter your university email"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="registerPassword">Password</label>
              <input
                id="registerPassword"
                name="password"
                type="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
                required
              />
              <small className="field-hint">Use at least 8 characters.</small>
            </div>

            <div className="form-field">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
            </div>

            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="auth-submit-button"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?
            <Link to="/login"> Log In</Link>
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

export default Register;
