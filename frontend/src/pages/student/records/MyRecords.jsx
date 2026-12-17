import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../../components/layout/Navbar";
import { apiRequest } from "../../../services/api";
import "./MyRecords.css";

function MyRecords() {
  const [records, setRecords] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");

  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Load real records from the backend.
  const loadRecords = async () => {
    try {
      setError("");

      const response = await apiRequest("/api/v1/records");

      setRecords(response.data || []);
    } catch (err) {
      console.error("Error loading records:", err);
      setError(err.message || "Could not load your records.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  // Get categories from the loaded records.
  const categories = useMemo(() => {
    const names = records
      .map((record) => record.category?.name)
      .filter(Boolean);

    return ["All Categories", ...new Set(names)];
  }, [records]);

  // Search and category filtering.
  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const title = (record.title || "").toLowerCase();
      const organization = (record.organization || "").toLowerCase();
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        title.includes(search) || organization.includes(search);

      const matchesCategory =
        selectedCategory === "All Categories" ||
        record.category?.name === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [records, searchTerm, selectedCategory]);

  // Statistics.
  const approvedCount = records.filter(
    (record) => record.status === "APPROVED",
  ).length;

  const pendingCount = records.filter(
    (record) => record.status === "PENDING",
  ).length;

  const rejectedCount = records.filter(
    (record) => record.status === "REJECTED",
  ).length;

  // Format dates.
  const formatDate = (date) => {
    if (!date) return null;

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Delete directly without browser confirmation alerts.
  const handleDelete = async (id) => {
    if (deletingId) return;

    setDeletingId(id);
    setError("");
    setSuccessMessage("");

    try {
      await apiRequest(`/api/v1/records/${id}`, {
        method: "DELETE",
      });

      setRecords((previous) => previous.filter((record) => record.id !== id));

      setSuccessMessage("Record deleted successfully.");
    } catch (err) {
      console.error("Error deleting record:", err);
      setError(err.message || "Could not delete this record.");
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "APPROVED":
        return "Approved";
      case "REJECTED":
        return "Rejected";
      case "PENDING":
        return "Pending";
      default:
        return status || "Pending";
    }
  };

  return (
    <div className="my-records-page">
      <Navbar
        links={[
          { label: "Home", to: "/" },
          { label: "My Profile", to: "/profile" },
          { label: "My Records", to: "/my-records" },
          { label: "My Skills", to: "/my-skills" },
        ]}
        actions={[{ label: "Log Out", to: "/login", variant: "text" }]}
      />

      <main className="records-container">
        {/* Page Heading */}
        <section className="records-heading">
          <div>
            <span className="records-eyebrow">STUDENT PORTAL</span>

            <h1>My Records</h1>

            <p>
              Manage and track all your academic and extracurricular
              achievements in one place.
            </p>
          </div>

          <Link to="/add-record" className="add-record-button">
            <span>+</span> Add Record
          </Link>
        </section>

        {/* Statistics */}
        <section className="records-stats">
          <div className="record-stat-card">
            <span className="stat-icon total-icon">▤</span>

            <div>
              <p>Total Records</p>
              <strong>{records.length}</strong>
            </div>
          </div>

          <div className="record-stat-card">
            <span className="stat-icon approved-icon">✓</span>

            <div>
              <p>Approved</p>
              <strong>{approvedCount}</strong>
            </div>
          </div>

          <div className="record-stat-card">
            <span className="stat-icon pending-icon">◷</span>

            <div>
              <p>Pending Review</p>
              <strong>{pendingCount}</strong>
            </div>
          </div>
        </section>

        {/* Records Section */}
        <section className="records-content">
          <div className="records-toolbar">
            <div>
              <h2>Your Achievements</h2>
              <p>All your submitted records and activities.</p>
            </div>

            <span className="records-count">
              {filteredRecords.length} Records
            </span>
          </div>

          {/* Messages */}
          {error && <div className="add-error">{error}</div>}

          {successMessage && (
            <div className="add-success-message">{successMessage}</div>
          )}

          {/* Search and Filters */}
          <div className="records-filters">
            <div className="records-search">
              <span>⌕</span>

              <input
                type="text"
                placeholder="Search by record name or organization..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* Records List */}
          {isLoading ? (
            <div className="records-empty">
              <h3>Loading records...</h3>
            </div>
          ) : filteredRecords.length > 0 ? (
            <div className="records-list">
              {filteredRecords.map((record) => {
                const status = record.status || "PENDING";
                const startDate = formatDate(record.startDate);
                const completionDate = formatDate(record.completionDate);

                return (
                  <article className="record-card" key={record.id}>
                    <div className="record-main">
                      <div className="record-category-icon">▤</div>

                      <div className="record-details">
                        <div className="record-title-row">
                          <h3>{record.title}</h3>

                          <span
                            className={`record-status status-${status.toLowerCase()}`}
                          >
                            {getStatusLabel(status)}
                          </span>
                        </div>

                        <span className="record-category">
                          {record.category?.name || "Uncategorized"}
                        </span>

                        {record.description && (
                          <p className="record-description">
                            {record.description}
                          </p>
                        )}

                        <div className="record-meta">
                          {record.organization && (
                            <span>▣ {record.organization}</span>
                          )}

                          {startDate && <span>Start: {startDate}</span>}

                          {completionDate && (
                            <span>Completed: {completionDate}</span>
                          )}
                        </div>

                        {/* Evidence Links */}
                        {record.links?.length > 0 && (
                          <div className="record-evidence">
                            {record.links.map((link) => (
                              <a
                                key={link.id || link.url}
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {link.title || "View Evidence"}
                              </a>
                            ))}
                          </div>
                        )}

                        {/* Related Skills */}
                        {record.skills?.length > 0 && (
                          <div className="record-evidence">
                            <span>
                              Skills:{" "}
                              {record.skills
                                .map((item) => item.skill?.name)
                                .filter(Boolean)
                                .join(", ")}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="record-actions">
                      {status === "PENDING" && (
                        <>
                          <Link
                            to={`/edit-record/${record.id}`}
                            className="edit-record-button"
                          >
                            Edit
                          </Link>

                          <button
                            type="button"
                            className="delete-record-button"
                            onClick={() => handleDelete(record.id)}
                            disabled={deletingId === record.id}
                          >
                            {deletingId === record.id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="records-empty">
              <span>▤</span>

              <h3>
                {records.length === 0 ? "No records yet" : "No records found"}
              </h3>

              <p>
                {records.length === 0
                  ? "Start by adding your first achievement."
                  : "Try changing your search or category filter."}
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default MyRecords;
