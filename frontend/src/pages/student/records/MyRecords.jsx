import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../../components/layout/Navbar";
import { apiRequest } from "../../../services/api";
import "./MyRecords.css";

// Format dates returned by the backend.
const formatDate = (date) => {
  if (!date) return "Date not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date not specified";
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function MyRecords() {
  const [records, setRecords] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // Load records from the backend when the page opens.
  useEffect(() => {
    let isMounted = true;

    const fetchRecords = async () => {
      try {
        const response = await apiRequest("/api/v1/records", {
          cache: "no-store",
        });

        if (!Array.isArray(response?.data)) {
          throw new Error("Invalid records response from the server.");
        }

        if (isMounted) {
          setRecords(response.data);
          setError("");
        }
      } catch (err) {
        console.error("Error loading records:", err);

        if (isMounted) {
          setError(err.message || "Could not load your records.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchRecords();

    return () => {
      isMounted = false;
    };
  }, []);

  // Reload records when the user clicks Try Again.
  const loadRecords = async () => {
    setIsLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      const response = await apiRequest("/api/v1/records", {
        cache: "no-store",
      });

      if (!Array.isArray(response?.data)) {
        throw new Error("Invalid records response from the server.");
      }

      setRecords(response.data);
    } catch (err) {
      console.error("Error loading records:", err);
      setError(err.message || "Could not load your records.");
    } finally {
      setIsLoading(false);
    }
  };

  // Get categories from the records returned by the backend.
  const categories = useMemo(() => {
    const categoryNames = [
      ...new Set(
        records.map((record) => record.category?.name).filter(Boolean),
      ),
    ];

    return ["All Categories", ...categoryNames];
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

  // Statistics based on actual backend records.
  const approvedCount = records.filter(
    (record) => record.status === "APPROVED",
  ).length;

  const pendingCount = records.filter(
    (record) => record.status === "PENDING",
  ).length;

  // Delete a pending record through the backend.
  const handleDelete = async (id) => {
    setDeletingId(id);
    setError("");
    setSuccessMessage("");

    try {
      await apiRequest(`/api/v1/records/${id}`, {
        method: "DELETE",
      });

      setRecords((previousRecords) =>
        previousRecords.filter((record) => record.id !== id),
      );

      setSuccessMessage("Record deleted successfully.");
    } catch (err) {
      console.error("Error deleting record:", err);
      setError(err.message || "Could not delete this record.");
    } finally {
      setDeletingId(null);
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
        actions={[{ label: "Log Out", variant: "logout" }]}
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

          {/* Loading, Error and Success Messages */}
          {isLoading && (
            <div className="records-empty">
              <p>Loading your records...</p>
            </div>
          )}

          {!isLoading && error && (
            <div className="records-empty" role="alert">
              <h3>Something went wrong</h3>
              <p>{error}</p>

              <button
                type="button"
                className="edit-record-button"
                onClick={loadRecords}
              >
                Try Again
              </button>
            </div>
          )}

          {!isLoading && !error && successMessage && (
            <p role="status">{successMessage}</p>
          )}

          {!isLoading && !error && (
            <>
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
              {filteredRecords.length > 0 ? (
                <div className="records-list">
                  {filteredRecords.map((record) => {
                    const status = record.status || "PENDING";

                    const displayStatus =
                      status.charAt(0) + status.slice(1).toLowerCase();

                    const recordDate =
                      record.completionDate ||
                      record.startDate ||
                      record.createdAt;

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
                                {displayStatus}
                              </span>
                            </div>

                            <span className="record-category">
                              {record.category?.name || "Uncategorized"}
                            </span>

                            <p className="record-description">
                              {record.description || "No description provided."}
                            </p>

                            <div className="record-meta">
                              {record.organization && (
                                <span>▣ {record.organization}</span>
                              )}

                              <span>◷ {formatDate(recordDate)}</span>
                            </div>

                            {/* Supporting Evidence Links */}
                            {record.links?.length > 0 && (
                              <div
                                className="record-evidence"
                                style={{
                                  marginTop: "15px",
                                  display: "flex",
                                  flexDirection: "column",
                                  alignItems: "flex-start",
                                  gap: "8px",
                                }}
                              >
                                <span
                                  style={{
                                    fontSize: "13px",
                                    color: "#667085",
                                    fontWeight: "600",
                                  }}
                                >
                                  Supporting Evidence
                                </span>

                                {record.links.map((link) => (
                                  <a
                                    key={link.id || link.url}
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    {link.title || link.url}
                                  </a>
                                ))}
                              </div>
                            )}

                            {/* Related Skills */}
                            {record.skills?.length > 0 && (
                              <div
                                className="record-skills"
                                style={{ marginTop: "12px" }}
                              >
                                <strong>Related Skills: </strong>

                                {record.skills
                                  .map((item) => item.skill?.name)
                                  .filter(Boolean)
                                  .join(", ")}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Record Actions */}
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
                                disabled={deletingId === record.id}
                                onClick={() => handleDelete(record.id)}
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
                /* Empty State */
                <div className="records-empty">
                  <span>▤</span>

                  <h3>No records found</h3>

                  <p>
                    {records.length === 0
                      ? "You haven't added any records yet."
                      : "Try changing your search or category filter."}
                  </p>

                  {records.length === 0 && (
                    <Link to="/add-record" className="add-record-button">
                      + Add Your First Record
                    </Link>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default MyRecords;
