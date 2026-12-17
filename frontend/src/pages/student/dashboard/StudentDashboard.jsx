import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../../components/layout/Navbar";
import { apiRequest } from "../../../services/api";
import "./StudentDashboard.css";

function StudentDashboard() {
  const [records, setRecords] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load the current student's records and skills from the backend.
  useEffect(() => {
    let cancelled = false;

    async function fetchDashboardData() {
      try {
        const [recordsResponse, skillsResponse] = await Promise.all([
          apiRequest("/api/v1/records"),
          apiRequest("/api/v1/skills/my-skills"),
        ]);

        if (cancelled) return;

        const studentRecords = recordsResponse.data || [];
        const studentSkills = skillsResponse.data || [];

        setRecords(studentRecords);

        // The backend returns StudentSkill rows containing a nested skill.
        setSkills(studentSkills.map((item) => item.skill).filter(Boolean));
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Could not load dashboard data.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchDashboardData();

    return () => {
      cancelled = true;
    };
  }, []);

  // Calculate statistics using the actual backend data.
  const approvedCount = records.filter(
    (record) => record.status?.toUpperCase() === "APPROVED",
  ).length;

  const pendingCount = records.filter(
    (record) => record.status?.toUpperCase() === "PENDING",
  ).length;

  const technicalSkills = skills.filter((skill) => skill.type === "TECHNICAL");

  const softSkills = skills.filter((skill) => skill.type === "SOFT");

  // Get the latest four records.
  const recentRecords = [...records]
    .sort(
      (a, b) =>
        new Date(b.createdAt || b.date || 0) -
        new Date(a.createdAt || a.date || 0),
    )
    .slice(0, 4);

  if (loading) {
    return (
      <div className="student-dashboard-page">
        <Navbar actions={[{ label: "Log Out", variant: "logout" }]} />
        <main className="dashboard-container">
          <p>Loading your dashboard...</p>
        </main>
      </div>
    );
  }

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
        actions={[{ label: "Log Out", variant: "logout" }]}
      />

      <main className="dashboard-container">
        {/* Welcome Section */}
        <section className="dashboard-welcome">
          <div>
            <span className="dashboard-eyebrow">STUDENT PORTAL</span>

            <h1>Welcome Back, Student!</h1>

            <p>
              Keep track of your academic achievements, manage your skills, and
              follow your progress.
            </p>
          </div>

          <Link to="/profile" className="welcome-profile-link">
            View My Profile →
          </Link>
        </section>

        {error && <p role="alert">{error}</p>}

        {/* Statistics */}
        <section className="dashboard-stats">
          <div className="dashboard-stat-card">
            <span className="dashboard-stat-icon total-records-icon">▤</span>

            <div>
              <p>Total Records</p>
              <strong>{records.length}</strong>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <span className="dashboard-stat-icon approved-records-icon">✓</span>

            <div>
              <p>Approved Records</p>
              <strong>{approvedCount}</strong>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <span className="dashboard-stat-icon pending-records-icon">◷</span>

            <div>
              <p>Pending Records</p>
              <strong>{pendingCount}</strong>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <span className="dashboard-stat-icon total-skills-icon">✦</span>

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
                {recentRecords.map((record) => {
                  const status = (record.status || "PENDING").toLowerCase();

                  const category =
                    record.category?.name || record.category || "Uncategorized";

                  return (
                    <article className="recent-record-item" key={record.id}>
                      <div className="recent-record-icon">▤</div>

                      <div className="recent-record-info">
                        <h3>{record.title}</h3>
                        <p>
                          {category}
                          {" · "}
                          {record.organization || "Not specified"}
                        </p>
                      </div>

                      <span className={`dashboard-status status-${status}`}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </span>
                    </article>
                  );
                })}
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
                <p className="dashboard-no-skills">No skills added yet.</p>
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
