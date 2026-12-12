import { Link } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import "./Profile.css";

const student = {
  name: "Student Name",
  university: "Port Said University",
  faculty: "Faculty of Engineering",
  department: "Computer and Control Engineering",
  academicYear: "Academic Year",
  email: "student@psu.edu.eg",
  bio: "Write a short introduction about your academic interests, skills, and professional goals.",
};

const professionalLinks = [
  { name: "LinkedIn", description: "Professional profile", icon: "in" },
  { name: "GitHub", description: "Projects and repositories", icon: "GH" },
  { name: "Behance", description: "Creative portfolio", icon: "Bē" },
];

function Profile() {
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
          <div className="profile-avatar">SN</div>

          <div className="profile-main-info">
            <span className="profile-status">STUDENT PROFILE</span>
            <h2>{student.name}</h2>
            <p>{student.department}</p>
            <span className="profile-university">
              {student.faculty} · {student.university}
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
                <strong>{student.name}</strong>
              </div>

              <div className="profile-detail">
                <span>University Email</span>
                <strong>{student.email}</strong>
              </div>

              <div className="profile-detail">
                <span>University</span>
                <strong>{student.university}</strong>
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
                <span>Faculty</span>
                <strong>{student.faculty}</strong>
              </div>

              <div className="profile-detail">
                <span>Department</span>
                <strong>{student.department}</strong>
              </div>

              <div className="profile-detail">
                <span>Academic Year</span>
                <strong>{student.academicYear}</strong>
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

            <p className="profile-bio">{student.bio}</p>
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
              {professionalLinks.map((link) => (
                <div className="professional-link-item" key={link.name}>
                  <span className="professional-link-icon">{link.icon}</span>

                  <div>
                    <strong>{link.name}</strong>
                    <small>{link.description}</small>
                  </div>

                  <span className="link-not-added">Not added</span>
                </div>
              ))}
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
