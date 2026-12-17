import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import { apiRequest } from "../../services/api.js";
import "./AdminDashboard.css";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [pendingRecords, setPendingRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard statistics and pending records from backend
  useEffect(() => {
    let isMounted = true;

    const loadDashboard = async () => {
      try {
        const [statsResponse, pendingResponse] = await Promise.all([
          apiRequest("/api/v1/dashboard/stats"),
          apiRequest("/api/v1/reviews/pending"),
        ]);

        if (!isMounted) return;

        setStats(statsResponse.data);
        setPendingRecords(
          Array.isArray(pendingResponse.data) ? pendingResponse.data : [],
        );
      } catch (err) {
        if (!isMounted) return;

        setError(err.message || "Failed to load dashboard data.");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  // Read statistics returned by backend
  const totalStudents = stats?.users?.students ?? 0;
  const totalRecords = stats?.records?.total ?? 0;
  const approvedCount = stats?.records?.approved ?? 0;
  const pendingCount = stats?.records?.pending ?? 0;
  const rejectedCount = stats?.records?.rejected ?? 0;

  // Get the latest four pending records
  const recentPendingRecords = pendingRecords.slice(0, 4);

  // Calculate percentages for the records overview
  const approvedPercentage = totalRecords
    ? (approvedCount / totalRecords) * 100
    : 0;

  const pendingPercentage = totalRecords
    ? (pendingCount / totalRecords) * 100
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
        actions={[{ label: "Log Out", variant: "logout" }]}
      />

      <main className="admin-dashboard-container">
        {/* Welcome Section */}
        <section className="admin-welcome">
          <div>
            <span className="admin-eyebrow">ADMINISTRATION PORTAL</span>

            <h1>Welcome Back, Admin!</h1>

            <p>
              Monitor student records, review submissions, and manage the
              university student skill platform.
            </p>
          </div>

          <div className="admin-welcome-icon">✦</div>
        </section>

        {/* System Statistics */}
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <span className="admin-section-label">SYSTEM OVERVIEW</span>
              <h2>Platform Statistics</h2>
              <p>A quick overview of the available records.</p>
            </div>
          </div>

          <div className="admin-stats-grid">
            <article className="admin-stat-card">
              <span className="admin-stat-icon students-stat-icon">♙</span>
              <div>
                <p>Total Students</p>
                <strong>{loading ? "..." : totalStudents}</strong>
                <span>Registered students</span>
              </div>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon records-stat-icon">▤</span>
              <div>
                <p>Total Records</p>
                <strong>{loading ? "..." : totalRecords}</strong>
                <span>Available records</span>
              </div>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon pending-stat-icon">◷</span>
              <div>
                <p>Pending Reviews</p>
                <strong>{loading ? "..." : pendingCount}</strong>
                <span>Awaiting review</span>
              </div>
            </article>

            <article className="admin-stat-card">
              <span className="admin-stat-icon approved-stat-icon">✓</span>
              <div>
                <p>Approved Records</p>
                <strong>{loading ? "..." : approvedCount}</strong>
                <span>Approved submissions</span>
              </div>
            </article>
          </div>
        </section>

        {/* Pending Records */}
        <section className="admin-panel pending-review-panel">
          <div className="admin-panel-heading">
            <div>
              <span className="admin-section-label">NEEDS ATTENTION</span>
              <h2>Pending Reviews</h2>
              <p>Records waiting for administrative review.</p>
            </div>

            <Link to="/admin/pending-records">View All →</Link>
          </div>

          {loading ? (
            <div className="admin-empty-state">
              <p>Loading pending records...</p>
            </div>
          ) : recentPendingRecords.length > 0 ? (
            <div className="admin-pending-list">
              {recentPendingRecords.map((record) => (
                <article className="admin-pending-item" key={record.id}>
                  <div className="admin-pending-icon">▤</div>

                  <div className="admin-pending-info">
                    <h3>{record.title}</h3>
                    <p>
                      {record.organization || "Organization not specified"}
                      {" · "}
                      {record.category?.name || "Uncategorized"}
                    </p>
                  </div>

                  <span className="admin-pending-status">Pending</span>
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
        <section className="admin-panel records-overview-panel">
          <div className="admin-panel-heading">
            <div>
              <span className="admin-section-label">RECORD ANALYTICS</span>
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
                <strong>{loading ? "..." : totalRecords}</strong>
                <span>Total Records</span>
              </div>
            </div>

            {/* Chart Legend */}
            <div className="admin-chart-legend">
              <div className="admin-legend-item">
                <div className="admin-legend-info">
                  <span className="status-indicator approved-indicator"></span>
                  <span>Approved</span>
                </div>
                <strong>{loading ? "..." : approvedCount}</strong>
              </div>

              <div className="admin-legend-item">
                <div className="admin-legend-info">
                  <span className="status-indicator pending-indicator"></span>
                  <span>Pending</span>
                </div>
                <strong>{loading ? "..." : pendingCount}</strong>
              </div>

              <div className="admin-legend-item">
                <div className="admin-legend-info">
                  <span className="status-indicator rejected-indicator"></span>
                  <span>Rejected</span>
                </div>
                <strong>{loading ? "..." : rejectedCount}</strong>
              </div>
            </div>
          </div>
        </section>

        {/* Management Center */}
        <section className="admin-management-section">
          <div className="admin-panel-heading">
            <div>
              <span className="admin-section-label">ADMINISTRATION</span>
              <h2>Management Center</h2>
              <p>Access the main administrative functions.</p>
            </div>
          </div>

          <div className="admin-management-grid">
            <Link to="/admin/students" className="admin-management-card">
              <span className="management-card-icon students-management-icon">
                ♙
              </span>
              <div>
                <h3>Students Management</h3>
                <p>View and manage student information.</p>
              </div>
              <strong>→</strong>
            </Link>

            <Link to="/admin/pending-records" className="admin-management-card">
              <span className="management-card-icon records-management-icon">
                ▤
              </span>
              <div>
                <h3>Records Review</h3>
                <p>Review and manage submitted records.</p>
              </div>
              <strong>→</strong>
            </Link>

            <Link to="/admin/categories" className="admin-management-card">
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

        {/* Backend Connection Status */}
        <div className="admin-prototype-notice">
          <span>ⓘ</span>
          <p>
            {error
              ? `Unable to load dashboard data: ${error}`
              : loading
                ? "Loading dashboard data from the backend..."
                : "Dashboard statistics and pending records are connected to the backend."}
          </p>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;
