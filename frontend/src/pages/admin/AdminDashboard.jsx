
import { useMemo } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import "./AdminDashboard.css";

function AdminDashboard() {
  // Load available records from localStorage
  const records = useMemo(() => {
    try {
      const savedRecords = localStorage.getItem("studentRecords");
      const parsedRecords = savedRecords
        ? JSON.parse(savedRecords)
        : [];

      return Array.isArray(parsedRecords) ? parsedRecords : [];
    } catch (error) {
      console.error("Error loading records:", error);
      return [];
    }
  }, []);

  // Calculate record statistics
  const approvedCount = records.filter(
    (record) => record.status === "Approved"
  ).length;

  const pendingRecords = records.filter(
    (record) => record.status === "Pending"
  );

  const rejectedCount = records.filter(
    (record) => record.status === "Rejected"
  ).length;

  // Get the latest pending records
  const recentPendingRecords = [...pendingRecords]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 4);

  // Calculate percentages for the records overview
  const totalRecords = records.length;

  const approvedPercentage = totalRecords
    ? (approvedCount / totalRecords) * 100
    : 0;

  const pendingPercentage = totalRecords
    ? (pendingRecords.length / totalRecords) * 100
    : 0;

  const rejectedPercentage = totalRecords
    ? (rejectedCount / totalRecords) * 100
    : 0;

  return (
    <div className="admin-dashboard-page">
      <Navbar
        links={[
          { label: "Dashboard", to: "/admin-dashboard" },
          { label: "Students", to: "/admin/students" },
          { label: "Pending Records", to: "/admin/pending-records" },
          { label: "Categories & Skills", to: "/admin/categories" },
        ]}
        actions={[
          { label: "Log Out", to: "/login", variant: "text" },
        ]}
      />

      <main className="admin-dashboard-container">

        {/* Welcome Section */}
        <section className="admin-welcome">
          <div>
            <span className="admin-eyebrow">
              ADMINISTRATION PORTAL
            </span>

            <h1>Welcome Back, Admin!</h1>

            <p>
              Monitor student records, review submissions,
              and manage the university student skill platform.
            </p>
          </div>

          <div className="admin-welcome-icon">
            ✦
          </div>
        </section>

        {/* System Statistics */}
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <span className="admin-section-label">
                SYSTEM OVERVIEW
              </span>
              <h2>Platform Statistics</h2>
              <p>A quick overview of the available records.</p>
            </div>
          </div>

          <div className="admin-stats-grid">

            <article className="admin-stat-card">
              <span className="admin-stat-icon students-stat-icon">
                ♙
              </span>
              <div>
                <p>Total Students</p>
                <strong>—</strong>
                <span>Backend not connected</span>
              </div>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon records-stat-icon">
                ▤
              </span>
              <div>
                <p>Total Records</p>
                <strong>{totalRecords}</strong>
                <span>Available records</span>
              </div>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon pending-stat-icon">
                ◷
              </span>
              <div>
                <p>Pending Reviews</p>
                <strong>{pendingRecords.length}</strong>
                <span>Awaiting review</span>
              </div>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon approved-stat-icon">
                ✓
              </span>
              <div>
                <p>Approved Records</p>
                <strong>{approvedCount}</strong>
                <span>Approved submissions</span>
              </div>
            </article>

          </div>
        </section>

        {/* Pending Records */}
        <section className="admin-panel pending-review-panel">
          <div className="admin-panel-heading">
            <div>
              <span className="admin-section-label">
                NEEDS ATTENTION
              </span>
              <h2>Pending Reviews</h2>
              <p>Records waiting for administrative review.</p>
            </div>

            <Link to="/admin/pending-records">
              View All →
            </Link>
          </div>

          {recentPendingRecords.length > 0 ? (
            <div className="admin-pending-list">
              {recentPendingRecords.map((record) => (
                <article
                  className="admin-pending-item"
                  key={record.id}
                >
                  <div className="admin-pending-icon">
                    ▤
                  </div>

                  <div className="admin-pending-info">
                    <h3>{record.title}</h3>
                    <p>
                      {record.organization || "Organization not specified"}
                      {" · "}
                      {record.category || "Uncategorized"}
                    </p>
                  </div>

                  <span className="admin-pending-status">
                    Pending
                  </span>
                </article>
              ))}
            </div>
          ) : (
            <div className="admin-empty-state">
              <span>✓</span>
              <h3>No Pending Records</h3>
              <p>There are no records waiting for review.</p>
            </div>
          )}
        </section>

        {/* Records Status Overview */}
        
{/* Records Status Overview */}
<section className="admin-panel records-overview-panel">
  <div className="admin-panel-heading">
    <div>
      <span className="admin-section-label">
        RECORD ANALYTICS
      </span>
      <h2>Records Status Overview</h2>
      <p>Visual breakdown of submitted record statuses.</p>
    </div>
  </div>

  <div className="admin-chart-layout">

    {/* Donut Chart */}
    <div
      className="admin-donut-chart"
      style={{
        background:
          totalRecords > 0
            ? `conic-gradient(
                #5aa77a 0% ${approvedPercentage}%,
                #d5a84f ${approvedPercentage}% ${approvedPercentage + pendingPercentage}%,
                #d66b6b ${approvedPercentage + pendingPercentage}% 100%
              )`
            : "#edf0f4",
      }}
    >
      <div className="admin-donut-center">
        <strong>{totalRecords}</strong>
        <span>Total Records</span>
      </div>
    </div>

    {/* Chart Legend */}
    <div className="admin-chart-legend">
س
      <div className="admin-legend-item">
        <div className="admin-legend-info">
          <span className="status-indicator approved-indicator"></span>
          <span>Approved</span>
        </div>
        <strong>{approvedCount}</strong>
      </div>

      <div className="admin-legend-item">
        <div className="admin-legend-info">
          <span className="status-indicator pending-indicator"></span>
          <span>Pending</span>
        </div>
        <strong>{pendingRecords.length}</strong>
      </div>

      <div className="admin-legend-item">
        <div className="admin-legend-info">
          <span className="status-indicator rejected-indicator"></span>
          <span>Rejected</span>
        </div>
        <strong>{rejectedCount}</strong>
      </div>

    </div>
  </div>
</section>


        {/* Management Center */}
        <section className="admin-management-section">
          <div className="admin-panel-heading">
            <div>
              <span className="admin-section-label">
                ADMINISTRATION
              </span>
              <h2>Management Center</h2>
              <p>Access the main administrative functions.</p>
            </div>
          </div>

          <div className="admin-management-grid">

            <Link
              to="/admin/students"
              className="admin-management-card"
            >
              <span className="management-card-icon students-management-icon">
                ♙
              </span>
              <div>
                <h3>Students Management</h3>
                <p>View and manage student information.</p>
              </div>
              <strong>→</strong>
            </Link>

            <Link
              to="/admin/pending-records"
              className="admin-management-card"
            >
              <span className="management-card-icon records-management-icon">
                ▤
              </span>
              <div>
                <h3>Records Review</h3>
                <p>Review and manage submitted records.</p>
              </div>
              <strong>→</strong>
            </Link>

            <Link
              to="/admin/categories"
              className="admin-management-card"
            >
              <span className="management-card-icon categories-management-icon">
                ✦
              </span>
              <div>
                <h3>Categories & Skills</h3>
                <p>Manage available categories and skills.</p>
              </div>
              <strong>→</strong>
            </Link>

          </div>
        </section>

        {/* Prototype Notice */}
        <div className="admin-prototype-notice">
          <span>ⓘ</span>
          <p>
            Dashboard statistics currently use locally stored prototype
            data. Student-wide data will be available after backend
            integration.
          </p>
        </div>

      </main>
    </div>
  );
}

export default AdminDashboard;
