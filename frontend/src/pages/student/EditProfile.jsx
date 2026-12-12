import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import "./EditProfile.css";

function EditProfile() {
  const [formData, setFormData] = useState({
    fullName: "Shahd Osama Mohamed Tantawy",
    university: "Port Said University",
    faculty: "Faculty of Engineering",
    department: "Computer and Control Engineering",
    academicYear: "Fourth Year",
    email: "student@eng.psu.edu.eg",
    bio: "",
    linkedin: "",
    github: "",
    behance: "",
  });

  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setSaved(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaved(true);
  };

  return (
    <div className="edit-profile-page">
      {/* NAVBAR */}
      <Navbar
        links={[
          { label: "Home", to: "/" },
          { label: "My Profile", to: "/profile" },
          { label: "My Records", to: "/my-records" },
          { label: "My Skills", to: "/my-skills" },
        ]}
        actions={[{ label: "Log Out", to: "/login", variant: "text" }]}
      />

      {/* EDIT PROFILE CONTENT */}
      <main className="edit-profile-container">
        <div className="edit-profile-heading">
          <div>
            <Link to="/profile" className="edit-back-link">
              ← Back to My Profile
            </Link>

            <h1>Edit Profile</h1>
            <p>Update your personal information and professional links.</p>
          </div>
        </div>

        <form className="edit-profile-form" onSubmit={handleSubmit}>
          {/* PERSONAL INFORMATION */}
          <section className="edit-section">
            <div className="edit-section-heading">
              <h2>Personal Information</h2>
              <p>Manage your basic personal details.</p>
            </div>

            <div className="edit-form-grid">
              <div className="edit-field">
                <label htmlFor="fullName">Full Name</label>
                <input
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="edit-field">
                <label htmlFor="email">University Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </section>

          {/* ACADEMIC INFORMATION */}
          <section className="edit-section">
            <div className="edit-section-heading">
              <h2>Academic Information</h2>
              <p>Your university and academic details.</p>
            </div>

            <div className="edit-form-grid">
              <div className="edit-field">
                <label htmlFor="university">University</label>
                <input
                  id="university"
                  name="university"
                  value={formData.university}
                  onChange={handleChange}
                  disabled
                />
              </div>

              <div className="edit-field">
                <label htmlFor="faculty">Faculty</label>
                <input
                  id="faculty"
                  name="faculty"
                  value={formData.faculty}
                  onChange={handleChange}
                  disabled
                />
              </div>

              <div className="edit-field">
                <label htmlFor="department">Department</label>
                <input
                  id="department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  disabled
                />
              </div>

              <div className="edit-field">
                <label htmlFor="academicYear">Academic Year</label>
                <select
                  id="academicYear"
                  name="academicYear"
                  value={formData.academicYear}
                  onChange={handleChange}
                >
                  <option>First Year</option>
                  <option>Second Year</option>
                  <option>Third Year</option>
                  <option>Fourth Year</option>
                  <option>Fifth Year</option>
                </select>
              </div>
            </div>
          </section>

          {/* ABOUT ME */}
          <section className="edit-section">
            <div className="edit-section-heading">
              <h2>About Me</h2>
              <p>Introduce yourself and highlight your interests.</p>
            </div>

            <div className="edit-field">
              <label htmlFor="bio">Short Bio</label>
              <textarea
                id="bio"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Write a short introduction about yourself..."
                maxLength={300}
                rows={4}
              />

              <span className="edit-field-hint">Maximum 300 characters.</span>
            </div>
          </section>

          {/* PROFESSIONAL LINKS */}
          <section className="edit-section">
            <div className="edit-section-heading">
              <h2>Professional Links</h2>
              <p>Add links to your professional profiles.</p>
            </div>

            <div className="edit-form-grid">
              <div className="edit-field">
                <label htmlFor="linkedin">LinkedIn URL</label>
                <input
                  id="linkedin"
                  name="linkedin"
                  type="url"
                  value={formData.linkedin}
                  onChange={handleChange}
                  placeholder="https://www.linkedin.com/in/..."
                />
              </div>

              <div className="edit-field">
                <label htmlFor="github">GitHub URL</label>
                <input
                  id="github"
                  name="github"
                  type="url"
                  value={formData.github}
                  onChange={handleChange}
                  placeholder="https://github.com/..."
                />
              </div>

              <div className="edit-field">
                <label htmlFor="behance">Behance URL</label>
                <input
                  id="behance"
                  name="behance"
                  type="url"
                  value={formData.behance}
                  onChange={handleChange}
                  placeholder="https://www.behance.net/..."
                />
              </div>
            </div>
          </section>

          {/* FORM ACTIONS */}
          <div className="edit-profile-actions">
            <Link to="/profile" className="edit-cancel-button">
              Cancel
            </Link>

            <button type="submit" className="edit-save-button">
              Save Changes
            </button>
          </div>

          {saved && (
            <p className="edit-save-message">
              This is a frontend preview. Changes are not saved permanently yet.
            </p>
          )}
        </form>
      </main>
    </div>
  );
}

export default EditProfile;
