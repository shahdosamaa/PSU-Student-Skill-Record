import { useEffect, useMemo, useState } from "react";
import Navbar from "../../../components/layout/Navbar";
import { apiRequest } from "../../../services/api";
import "./StudentsManagement.css";

function StudentsManagement() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFaculty, setSelectedFaculty] = useState("All");
  const [selectedDepartment, setSelectedDepartment] = useState("All");
  const [selectedYear, setSelectedYear] = useState("All");
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Fetch students from backend
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await apiRequest("/api/v1/users");

        const users = response.data || [];

        // Display students only, not admin accounts
        const studentsOnly = users
          .filter((user) => user.role === "STUDENT")
          .map((user) => {
            const profile = user.studentProfile;
            const counts = profile?._count || {};

            return {
              id: user.id,
              fullName: user.fullName || "N/A",
              email: user.email || "N/A",
              studentId: profile?.studentId || "N/A",
              faculty: profile?.facultyInfo?.name || "Not specified",
              department: profile?.departmentInfo?.name || "Not specified",
              academicYear: profile?.academicYear || "Not specified",
              recordsCount: counts.records ?? 0,
              skillsCount: counts.studentSkills ?? 0,
            };
          });

        setStudents(studentsOnly);
      } catch (err) {
        setError(err.message || "Failed to load students.");
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  const faculties = [
    "All",
    ...new Set(students.map((student) => student.faculty)),
  ];

  const departments = [
    "All",
    ...new Set(students.map((student) => student.department)),
  ];

  const years = [
    "All",
    ...new Set(students.map((student) => student.academicYear)),
  ];

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesSearch =
        student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.studentId.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesFaculty =
        selectedFaculty === "All" || student.faculty === selectedFaculty;

      const matchesDepartment =
        selectedDepartment === "All" ||
        student.department === selectedDepartment;

      const matchesYear =
        selectedYear === "All" || student.academicYear === selectedYear;

      return (
        matchesSearch && matchesFaculty && matchesDepartment && matchesYear
      );
    });
  }, [students, searchTerm, selectedFaculty, selectedDepartment, selectedYear]);

  const stats = [
    {
      label: "Total Students",
      value: students.length,
      icon: "👨‍🎓",
    },
    {
      label: "Faculties",
      value: new Set(
        students
          .map((student) => student.faculty)
          .filter((faculty) => faculty !== "Not specified"),
      ).size,
      icon: "🏛️",
    },
    {
      label: "Departments",
      value: new Set(
        students
          .map((student) => student.department)
          .filter((department) => department !== "Not specified"),
      ).size,
      icon: "📚",
    },
  ];

  return (
    <div className="students-management-page">
      <Navbar
        links={[
          { label: "Dashboard", to: "/admin-dashboard" },
          { label: "Students", to: "/admin/students" },
          { label: "Pending Records", to: "/admin/pending-records" },
          { label: "Categories & Skills", to: "/admin/categories" },
        ]}
        actions={[{ label: "Log Out", variant: "logout" }]}
      />

      <main className="students-management-container">
        <section className="students-page-heading">
          <div>
            <p className="students-eyebrow">ADMINISTRATION</p>
            <h1>Students Management</h1>
            <p>View and manage student information across the university.</p>
          </div>
        </section>

        {error && (
          <div className="students-demo-notice">
            <span>ⓘ</span>
            {error}
          </div>
        )}

        <section className="students-stats">
          {stats.map((stat) => (
            <div className="students-stat-card" key={stat.label}>
              <div className="students-stat-icon">{stat.icon}</div>
              <div>
                <p>{stat.label}</p>
                <h2>{loading ? "..." : stat.value}</h2>
              </div>
            </div>
          ))}
        </section>

        <section className="students-table-section">
          <div className="students-section-heading">
            <div>
              <h2>All Students</h2>
              <p>Browse student profiles and academic information.</p>
            </div>
            <span className="students-count">
              {loading ? "Loading..." : `${filteredStudents.length} Students`}
            </span>
          </div>

          <div className="students-filters">
            <input
              type="text"
              placeholder="Search by name, email, or student ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <select
              value={selectedFaculty}
              onChange={(e) => setSelectedFaculty(e.target.value)}
            >
              {faculties.map((faculty) => (
                <option key={faculty} value={faculty}>
                  {faculty === "All" ? "All Faculties" : faculty}
                </option>
              ))}
            </select>

            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
            >
              {departments.map((department) => (
                <option key={department} value={department}>
                  {department === "All" ? "All Departments" : department}
                </option>
              ))}
            </select>

            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
            >
              {years.map((year) => (
                <option key={year} value={year}>
                  {year === "All" ? "All Academic Years" : year}
                </option>
              ))}
            </select>
          </div>

          <div className="students-table-wrapper">
            <table className="students-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Faculty</th>
                  <th>Department</th>
                  <th>Academic Year</th>
                  <th>Records</th>
                  <th>Skills</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="students-empty-state">
                      Loading students...
                    </td>
                  </tr>
                ) : filteredStudents.length > 0 ? (
                  filteredStudents.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <div className="student-name-cell">
                          <div className="student-avatar">
                            {student.fullName.charAt(0)}
                          </div>
                          <div>
                            <strong>{student.fullName}</strong>
                            <span>{student.email}</span>
                            <small>{student.studentId}</small>
                          </div>
                        </div>
                      </td>
                      <td>{student.faculty}</td>
                      <td>{student.department}</td>
                      <td>{student.academicYear}</td>
                      <td>{student.recordsCount}</td>
                      <td>{student.skillsCount}</td>
                      <td>
                        <button
                          className="student-view-button"
                          onClick={() => setSelectedStudent(student)}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="students-empty-state">
                      No students match your search or filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {selectedStudent && (
        <div
          className="student-modal-overlay"
          onClick={() => setSelectedStudent(null)}
        >
          <div
            className="student-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="student-modal-close"
              onClick={() => setSelectedStudent(null)}
              aria-label="Close"
            >
              ×
            </button>

            <p className="students-eyebrow">STUDENT PROFILE</p>
            <h2>{selectedStudent.fullName}</h2>
            <p className="student-modal-email">{selectedStudent.email}</p>

            <div className="student-details-grid">
              <div>
                <span>Student ID</span>
                <strong>{selectedStudent.studentId}</strong>
              </div>
              <div>
                <span>Faculty</span>
                <strong>{selectedStudent.faculty}</strong>
              </div>
              <div>
                <span>Department</span>
                <strong>{selectedStudent.department}</strong>
              </div>
              <div>
                <span>Academic Year</span>
                <strong>{selectedStudent.academicYear}</strong>
              </div>
              <div>
                <span>Total Records</span>
                <strong>{selectedStudent.recordsCount}</strong>
              </div>
              <div>
                <span>Total Skills</span>
                <strong>{selectedStudent.skillsCount}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentsManagement;
