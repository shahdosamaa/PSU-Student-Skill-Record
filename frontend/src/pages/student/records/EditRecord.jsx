import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Navbar from "../../../components/layout/Navbar";
import { apiRequest } from "../../../services/api";
import "./AddRecord.css";

const toDateInput = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toISOString().slice(0, 10);
};

function EditRecord() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [record, setRecord] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    organization: "",
    studentRole: "",
    startDate: "",
    completionDate: "",
    description: "",
  });

  const [links, setLinks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  const today = new Date();

  const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  // Load the selected record from the backend.
  useEffect(() => {
    let isMounted = true;

    const loadRecord = async () => {
      try {
        const response = await apiRequest(`/api/v1/records/${id}`);

        const fetchedRecord = response?.data;

        if (!fetchedRecord) {
          throw new Error("Record not found.");
        }

        if (!isMounted) return;

        setRecord(fetchedRecord);

        setFormData({
          title: fetchedRecord.title || "",
          organization: fetchedRecord.organization || "",
          studentRole: fetchedRecord.studentRole || "",
          startDate: toDateInput(fetchedRecord.startDate),
          completionDate: toDateInput(fetchedRecord.completionDate),
          description: fetchedRecord.description || "",
        });

        setLinks(
          (fetchedRecord.links || []).map((link) => ({
            title: link.title || "",
            url: link.url || "",
          })),
        );

        if (fetchedRecord.status !== "PENDING") {
          setErrors({
            load: "Only pending records can be edited.",
          });
        }
      } catch (error) {
        console.error("Error loading record:", error);

        if (isMounted) {
          setErrors({
            load: error.message || "Could not load this record.",
          });
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadRecord();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
      submit: "",
    }));
  };

  // Evidence links management.
  const handleLinkChange = (index, field, value) => {
    setLinks((previous) =>
      previous.map((link, i) =>
        i === index ? { ...link, [field]: value } : link,
      ),
    );

    setErrors((previous) => ({
      ...previous,
      links: "",
    }));
  };

  const addLink = () => {
    setLinks((previous) => [...previous, { title: "", url: "" }]);
  };

  const removeLink = (index) => {
    setLinks((previous) => previous.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Record title is required.";
    } else if (formData.title.trim().length < 2) {
      newErrors.title = "Title must contain at least 2 characters.";
    } else if (formData.title.trim().length > 150) {
      newErrors.title = "Title cannot exceed 150 characters.";
    }

    if (formData.organization.trim().length > 150) {
      newErrors.organization = "Organization cannot exceed 150 characters.";
    }

    if (formData.studentRole.trim().length > 100) {
      newErrors.studentRole = "Student role cannot exceed 100 characters.";
    }

    if (formData.startDate && formData.startDate > localToday) {
      newErrors.startDate = "Start date cannot be in the future.";
    }

    if (formData.completionDate && formData.completionDate > localToday) {
      newErrors.completionDate = "Completion date cannot be in the future.";
    }

    if (
      formData.startDate &&
      formData.completionDate &&
      formData.completionDate < formData.startDate
    ) {
      newErrors.completionDate = "Completion date cannot be before start date.";
    }

    if (formData.description.trim().length > 500) {
      newErrors.description = "Description cannot exceed 500 characters.";
    }

    const filledLinks = links.filter(
      (link) => link.url.trim() || link.title.trim(),
    );

    for (const link of filledLinks) {
      if (!link.url.trim()) {
        newErrors.links = "Please enter a URL for every evidence link.";
        break;
      }

      try {
        const parsedUrl = new URL(link.url.trim());

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error("Invalid URL");
        }
      } catch {
        newErrors.links = "Please enter a valid URL for every evidence link.";
        break;
      }

      if (link.title.trim().length > 150) {
        newErrors.links = "Link title cannot exceed 150 characters.";
        break;
      }
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Update the record through the backend.
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm() || isSubmitting) return;

    setIsSubmitting(true);
    setErrors({});
    setSuccessMessage("");

    try {
      const recordData = {
        title: formData.title.trim(),
        organization: formData.organization.trim(),
        studentRole: formData.studentRole.trim(),
        description: formData.description.trim(),

        ...(formData.startDate ? { startDate: formData.startDate } : {}),

        ...(formData.completionDate
          ? { completionDate: formData.completionDate }
          : {}),

        links: links
          .filter((link) => link.url.trim())
          .map((link) => ({
            ...(link.title.trim() ? { title: link.title.trim() } : {}),
            url: link.url.trim(),
          })),
      };

      await apiRequest(`/api/v1/records/${id}`, {
        method: "PATCH",
        body: JSON.stringify(recordData),
      });

      setSuccessMessage("Record updated successfully!");

      setTimeout(() => {
        navigate("/my-records");
      }, 1000);
    } catch (error) {
      console.error("Error updating record:", error);

      setErrors((previous) => ({
        ...previous,
        submit:
          error.message || "Something went wrong while updating your record.",
      }));

      setIsSubmitting(false);
    }
  };

  // Loading state.
  if (isLoading) {
    return (
      <div className="add-record-page">
        <Navbar
          links={[
            { label: "Home", to: "/" },
            { label: "My Profile", to: "/profile" },
            { label: "My Records", to: "/my-records" },
          ]}
        />

        <main className="add-record-container">
          <p>Loading record...</p>
        </main>
      </div>
    );
  }

  // Record not found or cannot be edited.
  if (!record || errors.load) {
    return (
      <div className="add-record-page">
        <Navbar
          links={[
            { label: "Home", to: "/" },
            { label: "My Profile", to: "/profile" },
            { label: "My Records", to: "/my-records" },
          ]}
        />

        <main className="add-record-container">
          <div className="add-record-heading">
            <h1>{record ? "Record Cannot Be Edited" : "Record Not Found"}</h1>

            <p>
              {errors.load ||
                "The record you are trying to edit does not exist."}
            </p>

            <Link to="/my-records" className="add-back-link">
              ← Back to My Records
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="add-record-page">
      <Navbar
        links={[
          { label: "Home", to: "/" },
          { label: "My Profile", to: "/profile" },
          { label: "My Records", to: "/my-records" },
          { label: "My Skills", to: "/my-skills" },
        ]}
        actions={[{ label: "Log Out", variant: "logout" }]}
      />

      <main className="add-record-container">
        <div className="add-record-heading">
          <Link to="/my-records" className="add-back-link">
            ← Back to My Records
          </Link>

          <span className="add-record-eyebrow">STUDENT ACHIEVEMENTS</span>

          <h1>Edit Record</h1>

          <p>Update the information of your achievement.</p>
        </div>

        <form className="add-record-form" onSubmit={handleSubmit}>
          {/* Record Information */}
          <section className="add-form-section">
            <div className="add-section-heading">
              <span>01</span>

              <div>
                <h2>Record Information</h2>
                <p>Update the details of your achievement.</p>
              </div>
            </div>

            <div className="add-form-grid">
              <div className="add-field add-full-width">
                <label htmlFor="title">Record Title *</label>

                <input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  maxLength={150}
                />

                {errors.title && (
                  <span className="add-error">{errors.title}</span>
                )}
              </div>

              <div className="add-field">
                <label htmlFor="category">Category</label>

                <input
                  id="category"
                  value={record.category?.name || "Uncategorized"}
                  disabled
                />

                <span className="add-description-footer">
                  Category cannot be changed while editing.
                </span>
              </div>

              <div className="add-field">
                <label htmlFor="organization">
                  Organization / Issuing Entity
                </label>

                <input
                  id="organization"
                  name="organization"
                  value={formData.organization}
                  onChange={handleChange}
                  maxLength={150}
                />

                {errors.organization && (
                  <span className="add-error">{errors.organization}</span>
                )}
              </div>

              <div className="add-field">
                <label htmlFor="studentRole">Your Role</label>

                <input
                  id="studentRole"
                  name="studentRole"
                  value={formData.studentRole}
                  onChange={handleChange}
                  maxLength={100}
                />

                {errors.studentRole && (
                  <span className="add-error">{errors.studentRole}</span>
                )}
              </div>

              <div className="add-field">
                <label htmlFor="startDate">Start Date</label>

                <input
                  id="startDate"
                  name="startDate"
                  type="date"
                  max={localToday}
                  value={formData.startDate}
                  onChange={handleChange}
                />

                {errors.startDate && (
                  <span className="add-error">{errors.startDate}</span>
                )}
              </div>

              <div className="add-field">
                <label htmlFor="completionDate">Completion Date</label>

                <input
                  id="completionDate"
                  name="completionDate"
                  type="date"
                  max={localToday}
                  value={formData.completionDate}
                  onChange={handleChange}
                />

                {errors.completionDate && (
                  <span className="add-error">{errors.completionDate}</span>
                )}
              </div>

              <div className="add-field add-full-width">
                <label htmlFor="description">Description</label>

                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  maxLength={500}
                  rows={5}
                />

                <div className="add-description-footer">
                  {errors.description && (
                    <span className="add-error">{errors.description}</span>
                  )}

                  <span>{formData.description.length}/500 characters</span>
                </div>
              </div>
            </div>
          </section>

          {/* Supporting Evidence Links */}
          <section className="add-form-section">
            <div className="add-section-heading">
              <span>02</span>

              <div>
                <h2>Supporting Evidence</h2>
                <p>Add, edit, or remove links supporting your achievement.</p>
              </div>
            </div>

            <div className="add-upload-area">
              {links.length === 0 && <p>No evidence links added yet.</p>}

              {links.map((link, index) => (
                <div
                  key={index}
                  className="add-form-grid"
                  style={{
                    marginBottom: "16px",
                    padding: "16px",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                  }}
                >
                  <div className="add-field">
                    <label htmlFor={`link-title-${index}`}>Link Title</label>

                    <input
                      id={`link-title-${index}`}
                      value={link.title}
                      onChange={(event) =>
                        handleLinkChange(index, "title", event.target.value)
                      }
                      placeholder="e.g. Certificate"
                      maxLength={150}
                    />
                  </div>

                  <div className="add-field">
                    <label htmlFor={`link-url-${index}`}>Evidence URL</label>

                    <input
                      id={`link-url-${index}`}
                      type="url"
                      value={link.url}
                      onChange={(event) =>
                        handleLinkChange(index, "url", event.target.value)
                      }
                      placeholder="https://..."
                    />
                  </div>

                  <button
                    type="button"
                    className="delete-record-button"
                    onClick={() => removeLink(index)}
                  >
                    Remove Link
                  </button>
                </div>
              ))}

              <button
                type="button"
                className="edit-record-button"
                onClick={addLink}
              >
                + Add Evidence Link
              </button>

              {errors.links && (
                <span className="add-error">{errors.links}</span>
              )}
            </div>
          </section>

          {errors.submit && <div className="add-error">{errors.submit}</div>}

          {successMessage && (
            <div className="add-success-message">{successMessage}</div>
          )}

          <div className="add-form-actions">
            <Link to="/my-records" className="add-cancel-button">
              Cancel
            </Link>

            <button
              type="submit"
              className="add-submit-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Saving..." : "Save Changes →"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default EditRecord;
