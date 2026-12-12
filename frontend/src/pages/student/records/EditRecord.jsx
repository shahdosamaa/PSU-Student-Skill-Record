import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Navbar from "../../../components/layout/Navbar";
import "./AddRecord.css";

const categories = [
  "Courses & Certifications",
  "Training & Internships",
  "Projects",
  "Workshops & Events",
  "Competitions & Awards",
];

const convertImageToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read image."));

    reader.readAsDataURL(file);
  });
};

const getRecordById = (id) => {
  try {
    const records = JSON.parse(localStorage.getItem("studentRecords") || "[]");

    return records.find((record) => String(record.id) === String(id)) || null;
  } catch (error) {
    console.error("Error loading record:", error);
    return null;
  }
};

function EditRecord() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [record] = useState(() => getRecordById(id));

  const [formData, setFormData] = useState(() => ({
    title: record?.title || "",
    category: record?.category || "",
    organization: record?.organization || "",
    date: record?.date || "",
    description: record?.description || "",
  }));

  const [evidence, setEvidence] = useState(null);
  const [evidencePreview, setEvidencePreview] = useState(
    record?.evidencePreview || "",
  );
  const [evidenceName, setEvidenceName] = useState(record?.evidenceName || "");

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const today = new Date();

  const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    setErrors((previous) => ({
      ...previous,
      evidence: "",
    }));

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setErrors((previous) => ({
        ...previous,
        evidence: "Only JPG, PNG, and WebP images are allowed.",
      }));

      event.target.value = "";
      return;
    }

    if (file.size > 500 * 1024) {
      setErrors((previous) => ({
        ...previous,
        evidence: "Image size must not exceed 500 KB.",
      }));

      event.target.value = "";
      return;
    }

    setEvidence(file);
    setEvidenceName(file.name);

    if (evidencePreview.startsWith("blob:")) {
      URL.revokeObjectURL(evidencePreview);
    }

    setEvidencePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    if (evidencePreview.startsWith("blob:")) {
      URL.revokeObjectURL(evidencePreview);
    }

    setEvidence(null);
    setEvidencePreview("");
    setEvidenceName("");

    const input = document.getElementById("evidence");

    if (input) {
      input.value = "";
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Record title is required.";
    }

    if (!formData.category) {
      newErrors.category = "Please select a category.";
    }

    if (!formData.organization.trim()) {
      newErrors.organization = "Organization is required.";
    }

    if (!formData.date) {
      newErrors.date = "Achievement date is required.";
    } else if (formData.date > localToday) {
      newErrors.date = "Achievement date cannot be in the future.";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required.";
    } else if (formData.description.trim().length > 500) {
      newErrors.description = "Description must not exceed 500 characters.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm() || isSubmitting) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      const records = JSON.parse(
        localStorage.getItem("studentRecords") || "[]",
      );

      const imageBase64 = evidence
        ? await convertImageToBase64(evidence)
        : evidencePreview;

      const updatedRecords = records.map((item) => {
        if (String(item.id) !== String(id)) {
          return item;
        }

        return {
          ...item,
          title: formData.title.trim(),
          category: formData.category,
          organization: formData.organization.trim(),
          date: formData.date,
          description: formData.description.trim(),
          evidenceName,
          evidencePreview: imageBase64,
        };
      });

      localStorage.setItem("studentRecords", JSON.stringify(updatedRecords));

      setSuccessMessage("Record updated successfully!");

      setTimeout(() => {
        navigate("/my-records");
      }, 1000);
    } catch (error) {
      console.error("Error updating record:", error);

      setErrors((previous) => ({
        ...previous,
        submit:
          error.name === "QuotaExceededError"
            ? "Storage limit reached. Please use a smaller image."
            : "Something went wrong while updating your record.",
      }));

      setIsSubmitting(false);
    }
  };

  if (!record) {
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
            <h1>Record Not Found</h1>
            <p>The record you are trying to edit does not exist.</p>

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
        actions={[{ label: "Log Out", to: "/login", variant: "text" }]}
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
                  maxLength={100}
                />

                {errors.title && (
                  <span className="add-error">{errors.title}</span>
                )}
              </div>

              <div className="add-field">
                <label htmlFor="category">Category *</label>

                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                >
                  <option value="">Select a category</option>

                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>

                {errors.category && (
                  <span className="add-error">{errors.category}</span>
                )}
              </div>

              <div className="add-field">
                <label htmlFor="organization">
                  Organization / Issuing Entity *
                </label>

                <input
                  id="organization"
                  name="organization"
                  value={formData.organization}
                  onChange={handleChange}
                  maxLength={100}
                />

                {errors.organization && (
                  <span className="add-error">{errors.organization}</span>
                )}
              </div>

              <div className="add-field">
                <label htmlFor="date">Achievement Date *</label>

                <input
                  id="date"
                  name="date"
                  type="date"
                  max={localToday}
                  value={formData.date}
                  onChange={handleChange}
                />

                {errors.date && (
                  <span className="add-error">{errors.date}</span>
                )}
              </div>

              <div className="add-field add-full-width">
                <label htmlFor="description">Description *</label>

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

          <section className="add-form-section">
            <div className="add-section-heading">
              <span>02</span>

              <div>
                <h2>Supporting Evidence</h2>
                <p>Update or remove the supporting image (optional).</p>
              </div>
            </div>

            <div className="add-upload-area">
              <label htmlFor="evidence" className="add-upload-label">
                <span className="add-upload-icon">↑</span>
                <strong>Choose an image</strong>
                <span>JPG, PNG, or WebP · Maximum 500 KB</span>

                <input
                  id="evidence"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                />
              </label>

              {evidencePreview && (
                <div className="add-image-preview">
                  <img src={evidencePreview} alt="Evidence preview" />

                  <div>
                    <strong>{evidenceName}</strong>
                  </div>

                  <button type="button" onClick={removeImage}>
                    Remove
                  </button>
                </div>
              )}

              {errors.evidence && (
                <span className="add-error">{errors.evidence}</span>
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
