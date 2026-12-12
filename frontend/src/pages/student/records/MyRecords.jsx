import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../../components/layout/Navbar";
import "./MyRecords.css";

// Sample records
const initialRecords = [
  {
    id: 1,
    title: "Web Development Training",
    category: "Training & Internships",
    organization: "ITI",
    date: "2026-08-15",
    status: "Approved",
    description: "Completed practical training in modern web development.",
  },
  {
    id: 2,
    title: "React Fundamentals",
    category: "Courses & Certifications",
    organization: "Coursera",
    date: "2026-09-20",
    status: "Pending",
    description: "Successfully completed a course covering React fundamentals.",
  },
  {
    id: 3,
    title: "Student Management System",
    category: "Projects",
    organization: "University Project",
    date: "2026-10-10",
    status: "Approved",
    description: "Developed a student management system as a team project.",
  },
  {
    id: 4,
    title: "Tech Innovation Workshop",
    category: "Workshops & Events",
    organization: "Port Said University",
    date: "2026-11-05",
    status: "Rejected",
    description: "Participated in a technology and innovation workshop.",
  },
];

// Load saved records and merge them with sample records.
const getInitialRecords = () => {
  try {
    const savedRecords = localStorage.getItem("studentRecords");

    if (savedRecords !== null) {
      const parsedRecords = JSON.parse(savedRecords);

      if (Array.isArray(parsedRecords)) {
        const mergedRecords = [...parsedRecords];

        initialRecords.forEach((sampleRecord) => {
          const alreadyExists = mergedRecords.some(
            (record) => record.id === sampleRecord.id,
          );

          if (!alreadyExists) {
            mergedRecords.push(sampleRecord);
          }
        });

        localStorage.setItem("studentRecords", JSON.stringify(mergedRecords));

        return mergedRecords;
      }
    }

    localStorage.setItem("studentRecords", JSON.stringify(initialRecords));

    return initialRecords;
  } catch (error) {
    console.error("Error loading records:", error);
    return initialRecords;
  }
};

const categories = [
  "All Categories",
  "Courses & Certifications",
  "Training & Internships",
  "Projects",
  "Workshops & Events",
  "Competitions & Awards",
];

function MyRecords() {
  const [records, setRecords] = useState(getInitialRecords);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");

  // Selected image for large preview.
  const [selectedEvidence, setSelectedEvidence] = useState(null);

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
        record.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [records, searchTerm, selectedCategory]);

  // Statistics.
  const approvedCount = records.filter(
    (record) => record.status === "Approved",
  ).length;

  const pendingCount = records.filter(
    (record) => record.status === "Pending",
  ).length;

  // Delete record and update localStorage.
  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this record?",
    );

    if (!confirmed) return;

    const updatedRecords = records.filter((record) => record.id !== id);

    setRecords(updatedRecords);

    localStorage.setItem("studentRecords", JSON.stringify(updatedRecords));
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
              {filteredRecords.map((record) => (
                <article className="record-card" key={record.id}>
                  <div className="record-main">
                    <div className="record-category-icon">▤</div>

                    <div className="record-details">
                      <div className="record-title-row">
                        <h3>{record.title}</h3>

                        <span
                          className={`record-status status-${(
                            record.status || "Pending"
                          ).toLowerCase()}`}
                        >
                          {record.status || "Pending"}
                        </span>
                      </div>

                      <span className="record-category">{record.category}</span>

                      <p className="record-description">{record.description}</p>

                      <div className="record-meta">
                        <span>▣ {record.organization}</span>

                        <span>
                          ◷{" "}
                          {record.date
                            ? new Date(
                                `${record.date}T00:00:00`,
                              ).toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })
                            : "Date not specified"}
                        </span>
                      </div>

                      {/* Supporting Image */}
                      {record.evidencePreview && (
                        <div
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
                            Supporting Image
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              setSelectedEvidence({
                                image: record.evidencePreview,
                                title: record.title,
                              })
                            }
                            style={{
                              padding: 0,
                              border: "none",
                              background: "transparent",
                              cursor: "pointer",
                            }}
                            aria-label="View supporting image"
                          >
                            <img
                              src={record.evidencePreview}
                              alt={`Evidence for ${record.title}`}
                              style={{
                                width: "140px",
                                height: "100px",
                                objectFit: "cover",
                                borderRadius: "8px",
                                border: "1px solid #e7ebf0",
                                display: "block",
                              }}
                            />
                          </button>

                          <span
                            style={{
                              fontSize: "12px",
                              color: "#667085",
                            }}
                          >
                            Click image to view larger
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="record-actions">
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
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="records-empty">
              <span>▤</span>

              <h3>No records found</h3>

              <p>Try changing your search or category filter.</p>
            </div>
          )}
        </section>
      </main>

      {/* Large Image Preview */}
      {selectedEvidence && (
        <div
          onClick={() => setSelectedEvidence(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.8)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px",
            zIndex: 9999,
          }}
        >
          <div
            onClick={(event) => event.stopPropagation()}
            style={{
              background: "#ffffff",
              padding: "20px",
              borderRadius: "12px",
              maxWidth: "850px",
              width: "100%",
              maxHeight: "90vh",
              overflow: "auto",
              position: "relative",
            }}
          >
            <button
              type="button"
              onClick={() => setSelectedEvidence(null)}
              style={{
                position: "absolute",
                top: "10px",
                right: "12px",
                border: "none",
                background: "#f1f3f5",
                borderRadius: "50%",
                width: "32px",
                height: "32px",
                fontSize: "20px",
                cursor: "pointer",
              }}
              aria-label="Close image preview"
            >
              ×
            </button>

            <h3
              style={{
                color: "#172446",
                margin: "5px 35px 15px 0",
                fontSize: "18px",
              }}
            >
              {selectedEvidence.title}
            </h3>

            <img
              src={selectedEvidence.image}
              alt={`Supporting image for ${selectedEvidence.title}`}
              style={{
                display: "block",
                width: "100%",
                maxHeight: "70vh",
                objectFit: "contain",
                borderRadius: "8px",
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default MyRecords;
