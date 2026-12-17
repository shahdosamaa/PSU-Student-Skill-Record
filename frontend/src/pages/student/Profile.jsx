import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import { getMyProfile } from "../../services/userService";
import { apiRequest } from "../../services/api";
import "./Profile.css";

const professionalLinks = [
  {
    platform: "LINKEDIN",
    name: "LinkedIn",
    description: "Professional profile",
    icon: "in",
  },
  {
    platform: "GITHUB",
    name: "GitHub",
    description: "Projects and repositories",
    icon: "GH",
  },
  {
    platform: "BEHANCE",
    name: "Behance",
    description: "Creative portfolio",
    icon: "Bē",
  },
];

function Profile() {
  const [student, setStudent] = useState(null);
  const [savedLinks, setSavedLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProfile() {
      try {
        const [profileResponse, linksResponse] = await Promise.all([
          getMyProfile(),
          apiRequest("/api/v1/professional-links"),
        ]);

        setStudent(profileResponse.data);
        setSavedLinks(linksResponse.data || []);
      } catch (err) {
        setError(err.message || "Could not load your profile.");
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, []);

  if (loading) {
    return <main className="profile-page">Loading your profile...</main>;
  }

  if (error) {
    return (
      <main className="profile-page">
        <p className="auth-error" role="alert">
          {error}
        </p>
        <Link to="/login">Back to Login</Link>
      </main>
    );
  }

  const profile = student.studentProfile || {};

  const facultyName = profile.facultyInfo?.name || "Not added";
  const departmentName = profile.departmentInfo?.name || "Not added";

  return (
    <main className="profile-page">
      <Navbar
        links={[
          { label: "Home", to: "/" },
          { label: "My Profile", to: "/profile" },
          { label: "My Records", to: "/my-records" },
          { label: "My Skills", to: "/my-skills" },
        ]}
        actions={[{ label: "Log Out", to: "/login", variant: "text" }]}
      />

      <div className="profile-container">
        <div className="profile-page-heading">
          <div>
            <span className="profile-eyebrow">STUDENT ACCOUNT</span>
            <h1>My Profile</h1>
            <p>Manage and view your personal and academic information.</p>
          </div>

          <Link to="/edit-profile" className="profile-edit-button">
            <span>✎</span> Edit Profile
          </Link>
        </div>

        {/* PROFILE SUMMARY */}
        <section className="profile-hero-card">
          <div className="profile-avatar">
            {profile.profilePhotoUrl ? (
              <img
                src={profile.profilePhotoUrl}
                alt={student.fullName}
                className="profile-avatar-image"
              />
            ) : (
              <span className="profile-photo-placeholder">👤</span>
            )}
          </div>

          <div className="profile-main-info">
            <span className="profile-status">STUDENT PROFILE</span>
            <h2>{student.fullName}</h2>
            <p>
              {departmentName === "Not added"
                ? "Department not added"
                : departmentName}
            </p>
            <span className="profile-university">
              {facultyName === "Not added" ? "Faculty not added" : facultyName}{" "}
              · Port Said University
            </span>
          </div>
        </section>

        {/* PROFILE DETAILS */}
        <div className="profile-content-grid">
          {/* PERSONAL INFORMATION */}
          <section className="profile-section-card">
            <div className="profile-section-heading">
              <div>
                <span className="profile-section-label">PERSONAL DETAILS</span>
                <h3>Personal Information</h3>
              </div>
              <span className="profile-section-icon">01</span>
            </div>

            <div className="profile-details-list">
              <div className="profile-detail">
                <span>Full Name</span>
                <strong>{student.fullName}</strong>
              </div>

              <div className="profile-detail">
                <span>University Email</span>
                <strong>{student.email}</strong>
              </div>

              <div className="profile-detail">
                <span>University</span>
                <strong>Port Said University</strong>
              </div>
            </div>
          </section>

          {/* ACADEMIC INFORMATION */}
          <section className="profile-section-card">
            <div className="profile-section-heading">
              <div>
                <span className="profile-section-label">ACADEMIC DETAILS</span>
                <h3>Academic Information</h3>
              </div>
              <span className="profile-section-icon">02</span>
            </div>

            <div className="profile-details-list">
              <div className="profile-detail">
                <span>Student ID</span>
                <strong>{profile.studentId || "Not added"}</strong>
              </div>

              <div className="profile-detail">
                <span>Faculty</span>
                <strong>{facultyName}</strong>
              </div>

              <div className="profile-detail">
                <span>Department</span>
                <strong>{departmentName}</strong>
              </div>

              <div className="profile-detail">
                <span>Academic Year</span>
                <strong>{profile.academicYear || "Not added"}</strong>
              </div>
            </div>
          </section>

          {/* ABOUT ME */}
          <section className="profile-section-card profile-about-card">
            <div className="profile-section-heading">
              <div>
                <span className="profile-section-label">ABOUT THE STUDENT</span>
                <h3>About Me</h3>
              </div>
              <span className="profile-section-icon">03</span>
            </div>

            <p className="profile-bio">
              {profile.bio || "You haven't added your introduction yet."}
            </p>
          </section>

          {/* PROFESSIONAL LINKS */}
          <section className="profile-section-card profile-links-card">
            <div className="profile-section-heading">
              <div>
                <span className="profile-section-label">ONLINE PRESENCE</span>
                <h3>Professional Links</h3>
              </div>
              <span className="profile-section-icon">04</span>
            </div>

            <div className="professional-links-list">
              {professionalLinks.map((link) => {
                const savedLink = savedLinks.find(
                  (item) => item.platform === link.platform,
                );

                return (
                  <div className="professional-link-item" key={link.platform}>
                    <span className="professional-link-icon">{link.icon}</span>

                    <div>
                      <strong>{link.name}</strong>
                      <small>{link.description}</small>
                    </div>

                    {savedLink?.url ? (
                      <a
                        href={savedLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="professional-link-url"
                      >
                        View Profile
                      </a>
                    ) : (
                      <span className="link-not-added">Not added</span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* BOTTOM NOTE */}
        <div className="profile-bottom-note">
          <span className="profile-note-mark">PSU</span>
          <p>
            Your profile is the foundation of your Student Skill Record. Keep
            your information updated as your university journey grows.
          </p>
        </div>
      </div>
    </main>
  );
}

export default Profile;
