
import { useMemo } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../../components/layout/Navbar";
import "./StudentDashboard.css";

function StudentDashboard() {
  // Read student records from localStorage
  const records = useMemo(() => {
    try {
      const savedRecords = localStorage.getItem("studentRecords");
      return savedRecords ? JSON.parse(savedRecords) : [];
    } catch (error) {
      console.error("Error loading records:", error);
      return [];
    }
  }, []);

  // Read student skills from localStorage
  const skills = useMemo(() => {
    try {
      const savedSkills = localStorage.getItem("studentSkills");
      return savedSkills ? JSON.parse(savedSkills) : [];
    } catch (error) {
      console.error("Error loading skills:", error);
      return [];
    }
  }, []);

  // Calculate statistics
  const approvedCount = records.filter(
    (record) => record.status === "Approved"
  ).length;

  const pendingCount = records.filter(
    (record) => record.status === "Pending"
  ).length;

  const technicalSkills = skills.filter(
    (skill) => skill.type === "Technical Skills"
  );

  const softSkills = skills.filter(
    (skill) => skill.type === "Soft Skills"
  );

  // Get the latest four records
  const recentRecords = [...records]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 4);

  return (
    <div className="student-dashboard-page">
      <Navbar
        links={[
          { label: "Home", to: "/" },
          { label: "Dashboard", to: "/student-dashboard" },
          { label: "My Profile", to: "/profile" },
          { label: "My Records", to: "/my-records" },
          { label: "My Skills", to: "/my-skills" },
        ]}
        actions={[
          { label: "Log Out", to: "/login", variant: "text" },
        ]}
      />

      <main className="dashboard-container">

        {/* Welcome Section */}
        <section className="dashboard-welcome">
          <div>
            <span className="dashboard-eyebrow">
              STUDENT PORTAL
            </span>

            <h1>Welcome Back, Student!</h1>

            <p>
              Keep track of your academic achievements,
              manage your skills, and follow your progress.
            </p>
          </div>

          <Link to="/profile" className="welcome-profile-link">
            View My Profile →
          </Link>
        </section>

        {/* Statistics */}
        <section className="dashboard-stats">

          <div className="dashboard-stat-card">
            <span className="dashboard-stat-icon total-records-icon">
              ▤
            </span>

            <div>
              <p>Total Records</p>
              <strong>{records.length}</strong>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <span className="dashboard-stat-icon approved-records-icon">
              ✓
            </span>

            <div>
              <p>Approved Records</p>
              <strong>{approvedCount}</strong>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <span className="dashboard-stat-icon pending-records-icon">
              ◷
            </span>

            <div>
              <p>Pending Records</p>
              <strong>{pendingCount}</strong>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <span className="dashboard-stat-icon total-skills-icon">
              ✦
            </span>

            <div>
              <p>Total Skills</p>
              <strong>{skills.length}</strong>
            </div>
          </div>

        </section>

        {/* Main Dashboard Content */}
        <div className="dashboard-content">

          {/* Recent Records */}
          <section className="dashboard-panel recent-records-panel">
            <div className="dashboard-panel-heading">
              <div>
                <h2>Recent Records</h2>
                <p>Your latest submitted achievements.</p>
              </div>

              <Link to="/my-records">View All →</Link>
            </div>

            {recentRecords.length > 0 ? (
              <div className="recent-records-list">
                {recentRecords.map((record) => (
                  <article className="recent-record-item" key={record.id}>
                    <div className="recent-record-icon">▤</div>

                    <div className="recent-record-info">
                      <h3>{record.title}</h3>
                      <p>
                        {record.category || "Uncategorized"}
                        {" · "}
                        {record.organization || "Not specified"}
                      </p>
                    </div>

                    <span
                      className={`dashboard-status status-${(
                        record.status || "Pending"
                      ).toLowerCase()}`}
                    >
                      {record.status || "Pending"}
                    </span>
                  </article>
                ))}
              </div>
            ) : (
              <div className="dashboard-empty-state">
                <p>You haven't added any records yet.</p>
                <Link to="/add-record">Add Your First Record</Link>
              </div>
            )}
          </section>

          {/* Skills Overview */}
          <section className="dashboard-panel skills-overview-panel">
            <div className="dashboard-panel-heading">
              <div>
                <h2>Skills Overview</h2>
                <p>Your professional skill set.</p>
              </div>

              <Link to="/my-skills">Manage →</Link>
            </div>

            <div className="skills-overview-stats">
              <div className="skill-overview-item">
                <span className="technical-skill-dot"></span>
                <div>
                  <p>Technical Skills</p>
                  <strong>{technicalSkills.length}</strong>
                </div>
              </div>

              <div className="skill-overview-item">
                <span className="soft-skill-dot"></span>
                <div>
                  <p>Soft Skills</p>
                  <strong>{softSkills.length}</strong>
                </div>
              </div>
            </div>

            <div className="dashboard-skills-list">
              {skills.length > 0 ? (
                skills.slice(0, 6).map((skill) => (
                  <span className="dashboard-skill-tag" key={skill.id}>
                    {skill.name}
                  </span>
                ))
              ) : (
                <p className="dashboard-no-skills">
                  No skills added yet.
                </p>
              )}
            </div>
          </section>

        </div>

        {/* Quick Actions */}
        <section className="dashboard-quick-actions">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Access your most used student services.</p>
            </div>
          </div>

          <div className="quick-actions-grid">
            <Link to="/add-record" className="quick-action-card">
              <span>＋</span>
              <div>
                <h3>Add New Record</h3>
                <p>Submit a new achievement.</p>
              </div>
              <strong>→</strong>
            </Link>

            <Link to="/my-records" className="quick-action-card">
              <span>▤</span>
              <div>
                <h3>My Records</h3>
                <p>Review your achievements.</p>
              </div>
              <strong>→</strong>
            </Link>

            <Link to="/my-skills" className="quick-action-card">
              <span>✦</span>
              <div>
                <h3>My Skills</h3>
                <p>Manage your skill set.</p>
              </div>
              <strong>→</strong>
            </Link>

            <Link to="/profile" className="quick-action-card">
              <span>◎</span>
              <div>
                <h3>My Profile</h3>
                <p>View your personal information.</p>
              </div>
              <strong>→</strong>
            </Link>
          </div>
        </section>

      </main>
    </div>
  );
}

export default StudentDashboard;
