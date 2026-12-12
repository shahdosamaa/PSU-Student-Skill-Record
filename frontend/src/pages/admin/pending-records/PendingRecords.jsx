
import { useMemo, useState } from "react";
import Navbar from "../../../components/layout/Navbar";
import "./PendingRecords.css";

function PendingRecords() {
  const [records, setRecords] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("studentRecords")) || [];
    } catch {
      return [];
    }
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedRecord, setSelectedRecord] = useState(null);

  const pendingRecords = records.filter(
    (record) => record.status === "Pending"
  );

  const categories = [
    "All",
    ...new Set(pendingRecords.map((record) => record.category).filter(Boolean)),
  ];

  const filteredRecords = useMemo(() => {
    return pendingRecords.filter((record) => {
      const matchesSearch =
        record.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.organization?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory === "All" ||
        record.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [records, searchTerm, selectedCategory]);

  const updateRecordStatus = (recordId, newStatus) => {
    const updatedRecords = records.map((record) =>
      record.id === recordId
        ? { ...record, status: newStatus }
        : record
    );

    localStorage.setItem("studentRecords", JSON.stringify(updatedRecords));
    setRecords(updatedRecords);
    setSelectedRecord(null);
  };

  const stats = [
    {
      label: "Pending Reviews",
      value: pendingRecords.length,
      icon: "🕒",
    },
    {
      label: "Approved Records",
      value: records.filter((record) => record.status === "Approved").length,
      icon: "✓",
    },
    {
      label: "Rejected Records",
      value: records.filter((record) => record.status === "Rejected").length,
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
        actions={[{ label: "Log Out", to: "/login", variant: "login" }]}
      />

      <main className="pending-container">
        <section className="pending-heading">
          <div>
            <p className="pending-eyebrow">RECORDS MANAGEMENT</p>
            <h1>Pending Records</h1>
            <p>
              Review student submissions and manage their approval status.
            </p>
          </div>
        </section>

        <div className="pending-demo-notice">
          <span>ⓘ</span>
          Records are currently loaded from this browser's local storage.
          Backend integration is required for university-wide review.
        </div>

        <section className="pending-stats">
          {stats.map((stat) => (
            <div className="pending-stat-card" key={stat.label}>
              <div className="pending-stat-icon">{stat.icon}</div>
              <div>
                <p>{stat.label}</p>
                <h2>{stat.value}</h2>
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
              {filteredRecords.length} Pending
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
                {filteredRecords.length > 0 ? (
                  filteredRecords.map((record) => (
                    <tr key={record.id}>
                      <td>
                        <strong className="pending-record-title">
                          {record.title}
                        </strong>
                      </td>
                      <td>{record.category || "—"}</td>
                      <td>{record.organization || "—"}</td>
                      <td>{record.date || "—"}</td>
                      <td>
                        <span className="pending-status-badge">
                          Pending
                        </span>
                      </td>
                      <td>
                        <button
                          className="pending-view-button"
                          onClick={() => setSelectedRecord(record)}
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

      {selectedRecord && (
        <div
          className="pending-modal-overlay"
          onClick={() => setSelectedRecord(null)}
        >
          <div
            className="pending-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="pending-modal-close"
              onClick={() => setSelectedRecord(null)}
              aria-label="Close"
            >
              ×
            </button>

            <p className="pending-eyebrow">RECORD REVIEW</p>
            <h2>{selectedRecord.title}</h2>

            <div className="pending-details-list">
              <div>
                <span>Category</span>
                <strong>{selectedRecord.category || "—"}</strong>
              </div>
              <div>
                <span>Organization</span>
                <strong>{selectedRecord.organization || "—"}</strong>
              </div>
              <div>
                <span>Date</span>
                <strong>{selectedRecord.date || "—"}</strong>
              </div>
              <div>
                <span>Description</span>
                <strong>
                  {selectedRecord.description || "No description provided."}
                </strong>
              </div>
              <div>
                <span>Evidence</span>
                {selectedRecord.evidencePreview ? (
                  <a
                    href={selectedRecord.evidencePreview}
                    target="_blank"
                    rel="noreferrer"
                    className="pending-evidence-link"
                  >
                    View Attached Evidence
                  </a>
                ) : (
                  <strong>
                    {selectedRecord.evidenceName || "No evidence attached."}
                  </strong>
                )}
              </div>
            </div>

            <div className="pending-review-actions">
              <button
                className="pending-reject-button"
                onClick={() =>
                  updateRecordStatus(selectedRecord.id, "Rejected")
                }
              >
                Reject Record
              </button>

              <button
                className="pending-approve-button"
                onClick={() =>
                  updateRecordStatus(selectedRecord.id, "Approved")
                }
              >
                Approve Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PendingRecords;
