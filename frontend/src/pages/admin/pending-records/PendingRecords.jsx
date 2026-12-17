import { useEffect, useMemo, useState } from "react";
import Navbar from "../../../components/layout/Navbar";
import { apiRequest } from "../../../services/api.js";
import "./PendingRecords.css";

function PendingRecords() {
  const [records, setRecords] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedRecord, setSelectedRecord] = useState(null);

  const [reviewComment, setReviewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingReview, setLoadingReview] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Load pending records and dashboard statistics
  const loadData = async () => {
    const [pendingResponse, statsResponse] = await Promise.all([
      apiRequest("/api/v1/reviews/pending"),
      apiRequest("/api/v1/dashboard/stats"),
    ]);

    setRecords(Array.isArray(pendingResponse.data) ? pendingResponse.data : []);

    setDashboardStats(statsResponse.data);
  };

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        const [pendingResponse, statsResponse] = await Promise.all([
          apiRequest("/api/v1/reviews/pending"),
          apiRequest("/api/v1/dashboard/stats"),
        ]);

        if (!isMounted) return;

        setRecords(
          Array.isArray(pendingResponse.data) ? pendingResponse.data : [],
        );

        setDashboardStats(statsResponse.data);
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to load records.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Get available categories
  const categories = useMemo(() => {
    return [
      "All",
      ...new Set(
        records.map((record) => record.category?.name).filter(Boolean),
      ),
    ];
  }, [records]);

  // Filter records by search term and category
  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const matchesSearch =
        record.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.organization?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.student?.user?.fullName
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory === "All" ||
        record.category?.name === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [records, searchTerm, selectedCategory]);

  // Format submission date
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB");
  };

  // Open record details
  const openRecordReview = async (recordId) => {
    setError("");
    setSuccessMessage("");
    setReviewComment("");
    setLoadingReview(true);

    try {
      const response = await apiRequest(`/api/v1/reviews/${recordId}`);

      setSelectedRecord(response.data);
    } catch (err) {
      setError(err.message || "Failed to load record details.");
    } finally {
      setLoadingReview(false);
    }
  };

  // Approve or reject a record
  const updateRecordStatus = async (newStatus) => {
    if (!selectedRecord || submitting) return;

    if (newStatus === "reject" && !reviewComment.trim()) {
      setError("Please enter a reason for rejecting this record.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccessMessage("");

    try {
      const endpoint =
        newStatus === "approve"
          ? `/api/v1/reviews/${selectedRecord.id}/approve`
          : `/api/v1/reviews/${selectedRecord.id}/reject`;

      await apiRequest(endpoint, {
        method: "PATCH",
        body: JSON.stringify({
          comment: reviewComment.trim() || undefined,
        }),
      });

      setSelectedRecord(null);
      setReviewComment("");

      await loadData();

      setSuccessMessage(
        newStatus === "approve"
          ? "Record approved successfully."
          : "Record rejected successfully.",
      );
    } catch (err) {
      setError(err.message || "Failed to update record status.");
    } finally {
      setSubmitting(false);
    }
  };

  const stats = [
    {
      label: "Pending Reviews",
      value: dashboardStats?.records?.pending ?? 0,
      icon: "🕒",
    },
    {
      label: "Approved Records",
      value: dashboardStats?.records?.approved ?? 0,
      icon: "✓",
    },
    {
      label: "Rejected Records",
      value: dashboardStats?.records?.rejected ?? 0,
      icon: "✕",
    },
  ];

  return (
    <div className="pending-records-page">
      <Navbar
        links={[
          { label: "Dashboard", to: "/admin-dashboard" },
          { label: "Students", to: "/admin/students" },
          { label: "Pending Records", to: "/admin/pending-records" },
          { label: "Categories & Skills", to: "/admin/categories" },
        ]}
        actions={[{ label: "Log Out", variant: "logout" }]}
      />

      <main className="pending-container">
        <section className="pending-heading">
          <div>
            <p className="pending-eyebrow">RECORDS MANAGEMENT</p>
            <h1>Pending Records</h1>
            <p>Review student submissions and manage their approval status.</p>
          </div>
        </section>

        <div className="pending-demo-notice">
          <span>ⓘ</span>
          Records are loaded from the university database.
        </div>

        {error && (
          <p role="alert" className="pending-error-message">
            {error}
          </p>
        )}

        {successMessage && (
          <p role="status" className="pending-success-message">
            {successMessage}
          </p>
        )}

        <section className="pending-stats">
          {stats.map((stat) => (
            <div className="pending-stat-card" key={stat.label}>
              <div className="pending-stat-icon">{stat.icon}</div>
              <div>
                <p>{stat.label}</p>
                <h2>{loading ? "..." : stat.value}</h2>
              </div>
            </div>
          ))}
        </section>

        <section className="pending-table-section">
          <div className="pending-section-heading">
            <div>
              <h2>Submitted Records</h2>
              <p>Review records that are waiting for approval.</p>
            </div>
            <span className="pending-count">
              {loading ? "..." : `${filteredRecords.length} Pending`}
            </span>
          </div>

          <div className="pending-filters">
            <input
              type="text"
              placeholder="Search by record title or organization..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category === "All" ? "All Categories" : category}
                </option>
              ))}
            </select>
          </div>

          <div className="pending-table-wrapper">
            <table className="pending-table">
              <thead>
                <tr>
                  <th>Record Title</th>
                  <th>Category</th>
                  <th>Organization</th>
                  <th>Submission Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="pending-empty-state">
                      Loading records...
                    </td>
                  </tr>
                ) : filteredRecords.length > 0 ? (
                  filteredRecords.map((record) => (
                    <tr key={record.id}>
                      <td>
                        <strong className="pending-record-title">
                          {record.title}
                        </strong>
                      </td>

                      <td>{record.category?.name || "—"}</td>
                      <td>{record.organization || "—"}</td>
                      <td>{formatDate(record.createdAt)}</td>

                      <td>
                        <span className="pending-status-badge">Pending</span>
                      </td>

                      <td>
                        <button
                          className="pending-view-button"
                          onClick={() => openRecordReview(record.id)}
                          disabled={loadingReview}
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="pending-empty-state">
                      No pending records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Record Details Modal */}
      {(selectedRecord || loadingReview) && (
        <div
          className="pending-modal-overlay"
          onClick={() => {
            if (!submitting) {
              setSelectedRecord(null);
              setReviewComment("");
            }
          }}
        >
          <div
            className="pending-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="pending-modal-close"
              onClick={() => {
                setSelectedRecord(null);
                setReviewComment("");
              }}
              disabled={submitting}
              aria-label="Close"
            >
              ×
            </button>

            {loadingReview || !selectedRecord ? (
              <p>Loading record details...</p>
            ) : (
              <>
                <p className="pending-eyebrow">RECORD REVIEW</p>
                <h2>{selectedRecord.title}</h2>

                <div className="pending-details-list">
                  <div>
                    <span>Student</span>
                    <strong>
                      {selectedRecord.student?.user?.fullName || "—"}
                    </strong>
                  </div>

                  <div>
                    <span>Student Email</span>
                    <strong>
                      {selectedRecord.student?.user?.email || "—"}
                    </strong>
                  </div>

                  <div>
                    <span>Category</span>
                    <strong>{selectedRecord.category?.name || "—"}</strong>
                  </div>

                  <div>
                    <span>Organization</span>
                    <strong>{selectedRecord.organization || "—"}</strong>
                  </div>

                  <div>
                    <span>Student Role</span>
                    <strong>{selectedRecord.studentRole || "—"}</strong>
                  </div>

                  <div>
                    <span>Submission Date</span>
                    <strong>{formatDate(selectedRecord.createdAt)}</strong>
                  </div>

                  <div>
                    <span>Start Date</span>
                    <strong>{formatDate(selectedRecord.startDate)}</strong>
                  </div>

                  <div>
                    <span>Completion Date</span>
                    <strong>{formatDate(selectedRecord.completionDate)}</strong>
                  </div>

                  <div>
                    <span>Description</span>
                    <strong>
                      {selectedRecord.description || "No description provided."}
                    </strong>
                  </div>

                  <div>
                    <span>Evidence Links</span>
                    {selectedRecord.links?.length > 0 ? (
                      <div>
                        {selectedRecord.links.map((link) => (
                          <p key={link.id}>
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noreferrer"
                              className="pending-evidence-link"
                            >
                              {link.title || "View Evidence"}
                            </a>
                          </p>
                        ))}
                      </div>
                    ) : (
                      <strong>No evidence links provided.</strong>
                    )}
                  </div>

                  <div>
                    <span>Skills</span>
                    <strong>
                      {selectedRecord.skills?.length
                        ? selectedRecord.skills
                            .map((item) => item.skill?.name)
                            .filter(Boolean)
                            .join(", ")
                        : "—"}
                    </strong>
                  </div>
                </div>

                <div className="pending-review-actions">
                  <label htmlFor="review-comment">
                    Review Comment
                    <textarea
                      id="review-comment"
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Enter a rejection reason (required for rejection)..."
                      maxLength={1000}
                      rows={3}
                      disabled={submitting}
                    />
                  </label>

                  <button
                    className="pending-reject-button"
                    onClick={() => updateRecordStatus("reject")}
                    disabled={submitting}
                  >
                    {submitting ? "Processing..." : "Reject Record"}
                  </button>

                  <button
                    className="pending-approve-button"
                    onClick={() => updateRecordStatus("approve")}
                    disabled={submitting}
                  >
                    {submitting ? "Processing..." : "Approve Record"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default PendingRecords;
