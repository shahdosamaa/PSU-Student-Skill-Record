import { useEffect, useRef, useState } from "react";
import Navbar from "../../../components/layout/Navbar";
import { apiRequest } from "../../../services/api";
import "./CategoriesManagement.css";

function CategoriesManagement() {
  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [skillName, setSkillName] = useState("");
  const [skillType, setSkillType] = useState("Technical Skills");

  const [editingCategory, setEditingCategory] = useState(null);
  const [editingSkill, setEditingSkill] = useState(null);

  const [categorySearch, setCategorySearch] = useState("");
  const [skillSearch, setSkillSearch] = useState("");
  const [skillFilter, setSkillFilter] = useState("All");

  // References to both forms
  const categoryFormRef = useRef(null);
  const skillFormRef = useRef(null);

  // Convert backend skill type to frontend display text
  const formatSkillType = (type) => {
    return type === "TECHNICAL" ? "Technical Skills" : "Soft Skills";
  };

  // Convert frontend skill type to backend enum
  const getBackendSkillType = (type) => {
    return type === "Technical Skills" ? "TECHNICAL" : "SOFT";
  };

  // Fetch categories and skills from backend
  const fetchData = async () => {
    try {
      const [categoriesResponse, skillsResponse] = await Promise.all([
        apiRequest("/api/v1/categories"),
        apiRequest("/api/v1/skills"),
      ]);

      setCategories(categoriesResponse.data || []);

      setSkills(
        (skillsResponse.data || []).map((skill) => ({
          ...skill,
          type: formatSkillType(skill.type),
        })),
      );

      setError("");
    } catch (err) {
      setError(err.message || "Failed to load categories and skills.");
    }
  };

  // Initial data loading
  useEffect(() => {
    let cancelled = false;

    const loadInitialData = async () => {
      try {
        const [categoriesResponse, skillsResponse] = await Promise.all([
          apiRequest("/api/v1/categories"),
          apiRequest("/api/v1/skills"),
        ]);

        if (cancelled) return;

        setCategories(categoriesResponse.data || []);

        setSkills(
          (skillsResponse.data || []).map((skill) => ({
            ...skill,
            type: formatSkillType(skill.type),
          })),
        );
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to load categories and skills.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadInitialData();

    return () => {
      cancelled = true;
    };
  }, []);

  // Add or update category
  const handleCategorySubmit = async (e) => {
    e.preventDefault();

    const name = categoryName.trim();
    const description = categoryDescription.trim();

    if (!name) return;

    try {
      setError("");
      setSuccessMessage("");

      if (editingCategory !== null) {
        await apiRequest(`/api/v1/categories/${editingCategory}`, {
          method: "PATCH",
          body: JSON.stringify({
            name,
            description,
          }),
        });

        setSuccessMessage("Category updated successfully.");
      } else {
        await apiRequest("/api/v1/categories", {
          method: "POST",
          body: JSON.stringify({
            name,
            description,
          }),
        });

        setSuccessMessage("Category added successfully.");
      }

      setCategoryName("");
      setCategoryDescription("");
      setEditingCategory(null);

      await fetchData();
    } catch (err) {
      setError(err.message || "Failed to save category.");
    }
  };

  // Add or update skill
  const handleSkillSubmit = async (e) => {
    e.preventDefault();

    const name = skillName.trim();

    if (!name) return;

    try {
      setError("");
      setSuccessMessage("");

      const skillData = {
        name,
        type: getBackendSkillType(skillType),
      };

      if (editingSkill !== null) {
        await apiRequest(`/api/v1/skills/${editingSkill}`, {
          method: "PATCH",
          body: JSON.stringify(skillData),
        });

        setSuccessMessage("Skill updated successfully.");
      } else {
        await apiRequest("/api/v1/skills", {
          method: "POST",
          body: JSON.stringify(skillData),
        });

        setSuccessMessage("Skill added successfully.");
      }

      setSkillName("");
      setSkillType("Technical Skills");
      setEditingSkill(null);

      await fetchData();
    } catch (err) {
      setError(err.message || "Failed to save skill.");
    }
  };

  // Prepare category for editing and scroll to its form
  const editCategory = (category) => {
    setEditingCategory(category.id);
    setCategoryName(category.name);
    setCategoryDescription(category.description || "");
    setError("");
    setSuccessMessage("");

    categoryFormRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  // Prepare skill for editing and scroll to its form
  const editSkill = (skill) => {
    setEditingSkill(skill.id);
    setSkillName(skill.name);
    setSkillType(skill.type);
    setError("");
    setSuccessMessage("");

    skillFormRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  // Deactivate category
  const deleteCategory = async (id) => {
    try {
      setError("");
      setSuccessMessage("");

      await apiRequest(`/api/v1/categories/${id}/deactivate`, {
        method: "PATCH",
      });

      setSuccessMessage("Category deactivated successfully.");

      if (editingCategory === id) {
        setEditingCategory(null);
        setCategoryName("");
        setCategoryDescription("");
      }

      await fetchData();
    } catch (err) {
      setError(err.message || "Failed to deactivate category.");
    }
  };

  // Deactivate skill
  const deleteSkill = async (id) => {
    try {
      setError("");
      setSuccessMessage("");

      await apiRequest(`/api/v1/skills/${id}/deactivate`, {
        method: "PATCH",
      });

      setSuccessMessage("Skill deactivated successfully.");

      if (editingSkill === id) {
        setEditingSkill(null);
        setSkillName("");
        setSkillType("Technical Skills");
      }

      await fetchData();
    } catch (err) {
      setError(err.message || "Failed to deactivate skill.");
    }
  };

  // Filter categories
  const filteredCategories = categories.filter((item) =>
    item.name.toLowerCase().includes(categorySearch.toLowerCase()),
  );

  // Filter skills
  const filteredSkills = skills.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(skillSearch.toLowerCase());

    const matchesType = skillFilter === "All" || item.type === skillFilter;

    return matchesSearch && matchesType;
  });

  return (
    <div className="categories-management-page">
      <Navbar
        links={[
          { label: "Dashboard", to: "/admin-dashboard" },
          { label: "Students", to: "/admin/students" },
          { label: "Pending Records", to: "/admin/pending-records" },
          { label: "Categories & Skills", to: "/admin/categories" },
        ]}
        actions={[{ label: "Log Out", variant: "logout" }]}
      />

      <main className="categories-container">
        <section className="categories-heading">
          <p className="categories-eyebrow">ADMINISTRATION</p>
          <h1>Categories & Skills Management</h1>
          <p>Manage the categories and skills available on the platform.</p>
        </section>

        {error && (
          <div className="categories-demo-notice">
            <span>ⓘ</span> {error}
          </div>
        )}

        {successMessage && (
          <div className="categories-demo-notice">
            <span>✓</span> {successMessage}
          </div>
        )}

        {loading ? (
          <div className="management-section">
            <p className="management-empty">Loading categories and skills...</p>
          </div>
        ) : (
          <>
            <section className="management-section">
              <div className="management-section-heading">
                <div>
                  <h2>Categories Management</h2>
                  <p>
                    Manage the activity categories used when students submit
                    records.
                  </p>
                </div>
                <span className="management-count">
                  {categories.length} Categories
                </span>
              </div>

              <form
                ref={categoryFormRef}
                className="management-form"
                onSubmit={handleCategorySubmit}
              >
                <div className="management-input-group">
                  <label htmlFor="category-name">Category Name</label>
                  <input
                    id="category-name"
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    placeholder="Enter category name"
                    required
                  />
                </div>

                <div className="management-input-group">
                  <label htmlFor="category-description">Description</label>
                  <input
                    id="category-description"
                    value={categoryDescription}
                    onChange={(e) => setCategoryDescription(e.target.value)}
                    placeholder="Enter a short description"
                  />
                </div>

                <button className="management-primary-button" type="submit">
                  {editingCategory !== null ? "Save Changes" : "Add Category"}
                </button>

                {editingCategory !== null && (
                  <button
                    className="management-cancel-button"
                    type="button"
                    onClick={() => {
                      setEditingCategory(null);
                      setCategoryName("");
                      setCategoryDescription("");
                    }}
                  >
                    Cancel
                  </button>
                )}
              </form>

              <input
                className="management-search"
                placeholder="Search categories..."
                value={categorySearch}
                onChange={(e) => setCategorySearch(e.target.value)}
              />

              <div className="management-list">
                {filteredCategories.map((category) => (
                  <div className="management-list-item" key={category.id}>
                    <div className="management-item-info">
                      <strong>{category.name}</strong>
                      <p>
                        {category.description || "No description provided."}
                      </p>
                    </div>

                    <div className="management-item-actions">
                      <button
                        className="management-edit-button"
                        onClick={() => editCategory(category)}
                      >
                        Edit
                      </button>

                      <button
                        className="management-delete-button"
                        onClick={() => deleteCategory(category.id)}
                      >
                        Deactivate
                      </button>
                    </div>
                  </div>
                ))}

                {filteredCategories.length === 0 && (
                  <p className="management-empty">No categories found.</p>
                )}
              </div>
            </section>

            <section className="management-section">
              <div className="management-section-heading">
                <div>
                  <h2>Skills Management</h2>
                  <p>
                    Manage the technical and soft skills available to students.
                  </p>
                </div>
                <span className="management-count">{skills.length} Skills</span>
              </div>

              <form
                ref={skillFormRef}
                className="management-form"
                onSubmit={handleSkillSubmit}
              >
                <div className="management-input-group">
                  <label htmlFor="skill-name">Skill Name</label>
                  <input
                    id="skill-name"
                    value={skillName}
                    onChange={(e) => setSkillName(e.target.value)}
                    placeholder="Enter skill name"
                    required
                  />
                </div>

                <div className="management-input-group">
                  <label htmlFor="skill-type">Skill Type</label>
                  <select
                    id="skill-type"
                    value={skillType}
                    onChange={(e) => setSkillType(e.target.value)}
                  >
                    <option value="Technical Skills">Technical Skills</option>
                    <option value="Soft Skills">Soft Skills</option>
                  </select>
                </div>

                <button className="management-primary-button" type="submit">
                  {editingSkill !== null ? "Save Changes" : "Add Skill"}
                </button>

                {editingSkill !== null && (
                  <button
                    className="management-cancel-button"
                    type="button"
                    onClick={() => {
                      setEditingSkill(null);
                      setSkillName("");
                      setSkillType("Technical Skills");
                    }}
                  >
                    Cancel
                  </button>
                )}
              </form>

              <div className="management-skill-filters">
                <input
                  className="management-search"
                  placeholder="Search skills..."
                  value={skillSearch}
                  onChange={(e) => setSkillSearch(e.target.value)}
                />

                <select
                  value={skillFilter}
                  onChange={(e) => setSkillFilter(e.target.value)}
                >
                  <option value="All">All Skills</option>
                  <option value="Technical Skills">Technical Skills</option>
                  <option value="Soft Skills">Soft Skills</option>
                </select>
              </div>

              <div className="management-list">
                {filteredSkills.map((skill) => (
                  <div className="management-list-item" key={skill.id}>
                    <div className="management-item-info">
                      <strong>{skill.name}</strong>
                      <span
                        className={`skill-type-tag ${
                          skill.type === "Soft Skills" ? "soft-skill-tag" : ""
                        }`}
                      >
                        {skill.type}
                      </span>
                    </div>

                    <div className="management-item-actions">
                      <button
                        className="management-edit-button"
                        onClick={() => editSkill(skill)}
                      >
                        Edit
                      </button>

                      <button
                        className="management-delete-button"
                        onClick={() => deleteSkill(skill.id)}
                      >
                        Deactivate
                      </button>
                    </div>
                  </div>
                ))}

                {filteredSkills.length === 0 && (
                  <p className="management-empty">No skills found.</p>
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default CategoriesManagement;
