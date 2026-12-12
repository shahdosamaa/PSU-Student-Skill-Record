import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../../components/layout/Navbar";
import "./AddRecord.css";

const categories = [
  "Courses & Certifications",
  "Training & Internships",
  "Projects",
  "Workshops & Events",
  "Competitions & Awards",
];

// Convert uploaded image to Base64 so it can persist in localStorage.
const convertImageToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the image."));

    reader.readAsDataURL(file);
  });
};

function AddRecord() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    organization: "",
    date: "",
    description: "",
  });

  const [evidence, setEvidence] = useState(null);
  const [evidencePreview, setEvidencePreview] = useState("");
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

    setEvidence(null);
    setEvidencePreview("");

    setErrors((previous) => ({
      ...previous,
      evidence: "",
    }));

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    const maxSize = 500 * 1024;

    if (!allowedTypes.includes(file.type)) {
      setErrors((previous) => ({
        ...previous,
        evidence: "Only JPG, PNG, and WebP images are allowed.",
      }));

      event.target.value = "";
      return;
    }

    if (file.size > maxSize) {
      setErrors((previous) => ({
        ...previous,
        evidence: "Image size must not exceed 500 KB.",
      }));

      event.target.value = "";
      return;
    }

    setEvidence(file);

    // Preview the selected image.
    const previewUrl = URL.createObjectURL(file);
    setEvidencePreview(previewUrl);
  };

  const removeImage = () => {
    if (evidencePreview) {
      URL.revokeObjectURL(evidencePreview);
    }

    setEvidence(null);
    setEvidencePreview("");

    const input = document.getElementById("evidence");

    if (input) {
      input.value = "";
    }

    setErrors((previous) => ({
      ...previous,
      evidence: "",
    }));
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
      const storedData = localStorage.getItem("studentRecords");
      const existingRecords = storedData ? JSON.parse(storedData) : [];

      if (!Array.isArray(existingRecords)) {
        throw new Error("Stored records data is invalid.");
      }

      // Convert image to Base64 before saving.
      const imageBase64 = evidence ? await convertImageToBase64(evidence) : "";

      const newRecord = {
        id: Date.now(),
        title: formData.title.trim(),
        category: formData.category,
        organization: formData.organization.trim(),
        date: formData.date,
        description: formData.description.trim(),
        status: "Pending",
        evidenceName: evidence?.name || "",
        evidencePreview: imageBase64,
      };

      const updatedRecords = [...existingRecords, newRecord];

      localStorage.setItem("studentRecords", JSON.stringify(updatedRecords));

      setSuccessMessage("Your record has been added successfully.");

      setTimeout(() => {
        navigate("/my-records");
      }, 1000);
    } catch (error) {
      console.error("Error saving record:", error);

      setErrors((previous) => ({
        ...previous,
        submit:
          error.name === "QuotaExceededError"
            ? "Storage limit reached. Please use a smaller image."
            : "Something went wrong while saving your record. Please try again.",
      }));

      setIsSubmitting(false);
    }
  };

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

          <h1>Add New Record</h1>

          <p>
            Document a new achievement and add it to your university journey.
          </p>
        </div>

        <form className="add-record-form" onSubmit={handleSubmit}>
          {/* Record Information */}
          <section className="add-form-section">
            <div className="add-section-heading">
              <span>01</span>

              <div>
                <h2>Record Information</h2>
                <p>Enter the basic details of your achievement.</p>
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
                  placeholder="e.g. Web Development Training"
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
                  placeholder="e.g. ITI, Coursera, PSU"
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
                  placeholder="Describe your achievement, experience, or what you learned..."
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

          {/* Supporting Evidence */}
          <section className="add-form-section">
            <div className="add-section-heading">
              <span>02</span>

              <div>
                <h2>Supporting Evidence</h2>
                <p>Upload an image to support your achievement (optional).</p>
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

              {evidence && (
                <div className="add-image-preview">
                  <img src={evidencePreview} alt="Evidence preview" />

                  <div>
                    <strong>{evidence.name}</strong>
                    <span>{(evidence.size / 1024).toFixed(1)} KB</span>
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
              {isSubmitting ? "Saving..." : "Submit Record →"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default AddRecord;
