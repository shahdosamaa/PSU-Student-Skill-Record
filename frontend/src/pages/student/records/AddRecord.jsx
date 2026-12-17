import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../../components/layout/Navbar";
import { apiRequest } from "../../../services/api";
import "./AddRecord.css";

function AddRecord() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [availableSkills, setAvailableSkills] = useState([]);

  const [formData, setFormData] = useState({
    title: "",
    categoryId: "",
    organization: "",
    studentRole: "",
    startDate: "",
    completionDate: "",
    description: "",
  });

  const [links, setLinks] = useState([{ title: "", url: "" }]);

  const [selectedSkillIds, setSelectedSkillIds] = useState([]);

  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const today = new Date();

  const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  // Load categories and skills independently from the backend.
  useEffect(() => {
    const loadFormData = async () => {
      const [categoriesResult, skillsResult] = await Promise.allSettled([
        apiRequest("/api/v1/categories", {
          cache: "no-store",
        }),
        apiRequest("/api/v1/skills", {
          cache: "no-store",
        }),
      ]);

      if (categoriesResult.status === "fulfilled") {
        setCategories(categoriesResult.value.data || []);
      } else {
        console.error("Categories loading error:", categoriesResult.reason);

        setErrors((previous) => ({
          ...previous,
          categories:
            categoriesResult.reason?.message || "Could not load categories.",
        }));
      }

      if (skillsResult.status === "fulfilled") {
        setAvailableSkills(skillsResult.value.data || []);
      } else {
        console.error("Skills loading error:", skillsResult.reason);
      }

      setIsLoading(false);
    };

    loadFormData();
  }, []);

  // Handle form fields.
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

  // Handle evidence links.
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

  // Handle related skills.
  const toggleSkill = (skillId) => {
    setSelectedSkillIds((previous) =>
      previous.includes(skillId)
        ? previous.filter((id) => id !== skillId)
        : [...previous, skillId],
    );
  };

  // Validate form fields.
  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Record title is required.";
    } else if (formData.title.trim().length < 2) {
      newErrors.title = "Title must contain at least 2 characters.";
    }

    if (!formData.categoryId) {
      newErrors.categoryId = "Please select a category.";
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
      try {
        const parsedUrl = new URL(link.url.trim());

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error("Invalid URL");
        }
      } catch {
        newErrors.links = "Please enter a valid URL for every evidence link.";
        break;
      }
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Submit record to the backend.
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm() || isSubmitting) return;

    setIsSubmitting(true);
    setErrors({});
    setSuccessMessage("");

    try {
      const recordData = {
        title: formData.title.trim(),
        categoryId: formData.categoryId,
        organization: formData.organization.trim(),
        studentRole: formData.studentRole.trim(),
        description: formData.description.trim(),

        startDate: formData.startDate || undefined,
        completionDate: formData.completionDate || undefined,

        links: links
          .filter((link) => link.url.trim())
          .map((link) => ({
            ...(link.title.trim() ? { title: link.title.trim() } : {}),
            url: link.url.trim(),
          })),

        skillIds: selectedSkillIds,
      };

      await apiRequest("/api/v1/records", {
        method: "POST",
        body: JSON.stringify(recordData),
      });

      setSuccessMessage("Your record has been added successfully.");

      setTimeout(() => {
        navigate("/my-records");
      }, 1000);
    } catch (error) {
      console.error("Error creating record:", error);

      setErrors((previous) => ({
        ...previous,
        submit:
          error.message || "Something went wrong while saving your record.",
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

        {isLoading ? (
          <p>Loading categories and skills...</p>
        ) : (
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

              {errors.categories && (
                <div className="add-error">{errors.categories}</div>
              )}

              <div className="add-form-grid">
                <div className="add-field add-full-width">
                  <label htmlFor="title">Record Title *</label>

                  <input
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. Web Development Training"
                    maxLength={150}
                  />

                  {errors.title && (
                    <span className="add-error">{errors.title}</span>
                  )}
                </div>

                <div className="add-field">
                  <label htmlFor="categoryId">Category *</label>

                  <select
                    id="categoryId"
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    disabled={categories.length === 0}
                  >
                    <option value="">
                      {categories.length === 0
                        ? "No categories available"
                        : "Select a category"}
                    </option>

                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>

                  {errors.categoryId && (
                    <span className="add-error">{errors.categoryId}</span>
                  )}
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
                    placeholder="e.g. ITI, Coursera, PSU"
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
                    placeholder="e.g. Frontend Developer"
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
                  <p>
                    Add links to certificates, documents, or other evidence.
                  </p>
                </div>
              </div>

              <div className="add-evidence-list">
                {links.map((link, index) => (
                  <div className="add-evidence-item" key={index}>
                    <div className="add-field">
                      <label htmlFor={`link-title-${index}`}>Link Title</label>

                      <input
                        id={`link-title-${index}`}
                        value={link.title}
                        onChange={(event) =>
                          handleLinkChange(index, "title", event.target.value)
                        }
                        placeholder="e.g. Python Certificate"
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
                        placeholder="https://example.com"
                      />
                    </div>

                    {links.length > 1 && (
                      <button
                        type="button"
                        className="add-remove-link"
                        onClick={() => removeLink(index)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}

                {errors.links && (
                  <span className="add-error">{errors.links}</span>
                )}

                <button
                  type="button"
                  className="add-add-link"
                  onClick={addLink}
                >
                  + Add Another Evidence Link
                </button>
              </div>
            </section>

            {/* Related Skills */}
            <section className="add-form-section">
              <div className="add-section-heading">
                <span>03</span>

                <div>
                  <h2>Related Skills</h2>
                  <p>
                    Select the skills you used or gained from this achievement.
                  </p>
                </div>
              </div>

              {availableSkills.length === 0 ? (
                <p>No active skills are currently available.</p>
              ) : (
                <div className="add-skills-grid">
                  {availableSkills.map((skill) => (
                    <label className="add-skill-option" key={skill.id}>
                      <input
                        type="checkbox"
                        checked={selectedSkillIds.includes(skill.id)}
                        onChange={() => toggleSkill(skill.id)}
                      />

                      <span>
                        {skill.name}

                        <small>
                          {skill.type === "TECHNICAL" ? "Technical" : "Soft"}
                        </small>
                      </span>
                    </label>
                  ))}
                </div>
              )}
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
                disabled={isSubmitting || categories.length === 0}
              >
                {isSubmitting ? "Saving..." : "Submit Record →"}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}

export default AddRecord;
