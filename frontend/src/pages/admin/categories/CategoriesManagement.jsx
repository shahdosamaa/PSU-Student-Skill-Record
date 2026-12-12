
import { useState } from "react";
import Navbar from "../../../components/layout/Navbar";
import "./CategoriesManagement.css";

const initialCategories = [
  { id: 1, name: "Courses & Certifications", description: "Courses and professional certificates" },
  { id: 2, name: "Training & Internships", description: "Internships and practical training" },
  { id: 3, name: "Projects", description: "Academic and personal projects" },
  { id: 4, name: "Workshops & Events", description: "Workshops, seminars and events" },
  { id: 5, name: "Competitions", description: "Academic and technical competitions" },
];

const initialSkills = [
  { id: 1, name: "Python", type: "Technical Skills" },
  { id: 2, name: "JavaScript", type: "Technical Skills" },
  { id: 3, name: "React", type: "Technical Skills" },
  { id: 4, name: "Problem Solving", type: "Soft Skills" },
  { id: 5, name: "Teamwork", type: "Soft Skills" },
  { id: 6, name: "Communication", type: "Soft Skills" },
];

function readStorage(key, initialData) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : initialData;
  } catch {
    return initialData;
  }
}

function CategoriesManagement() {
  const [categories, setCategories] = useState(() =>
    readStorage("adminCategories", initialCategories)
  );

  const [skills, setSkills] = useState(() =>
    readStorage("adminSkills", initialSkills)
  );

  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [skillName, setSkillName] = useState("");
  const [skillType, setSkillType] = useState("Technical Skills");

  const [editingCategory, setEditingCategory] = useState(null);
  const [editingSkill, setEditingSkill] = useState(null);
  const [categorySearch, setCategorySearch] = useState("");
  const [skillSearch, setSkillSearch] = useState("");
  const [skillFilter, setSkillFilter] = useState("All");

  const saveCategories = (updated) => {
    setCategories(updated);
    localStorage.setItem("adminCategories", JSON.stringify(updated));
  };

  const saveSkills = (updated) => {
    setSkills(updated);
    localStorage.setItem("adminSkills", JSON.stringify(updated));
  };

  const handleCategorySubmit = (e) => {
    e.preventDefault();
    const name = categoryName.trim();

    if (!name) return;

    const duplicate = categories.some(
      (item) =>
        item.name.toLowerCase() === name.toLowerCase() &&
        item.id !== editingCategory
    );

    if (duplicate) {
      alert("This category already exists.");
      return;
    }

    let updated;

    if (editingCategory !== null) {
      updated = categories.map((item) =>
        item.id === editingCategory
          ? { ...item, name, description: categoryDescription.trim() }
          : item
      );
    } else {
      updated = [
        ...categories,
        {
          id: Date.now(),
          name,
          description: categoryDescription.trim(),
        },
      ];
    }

    saveCategories(updated);
    setCategoryName("");
    setCategoryDescription("");
    setEditingCategory(null);
  };

  const handleSkillSubmit = (e) => {
    e.preventDefault();
    const name = skillName.trim();

    if (!name) return;

    const duplicate = skills.some(
      (item) =>
        item.name.toLowerCase() === name.toLowerCase() &&
        item.id !== editingSkill
    );

    if (duplicate) {
      alert("This skill already exists.");
      return;
    }

    let updated;

    if (editingSkill !== null) {
      updated = skills.map((item) =>
        item.id === editingSkill
          ? { ...item, name, type: skillType }
          : item
      );
    } else {
      updated = [
        ...skills,
        { id: Date.now(), name, type: skillType },
      ];
    }

    saveSkills(updated);
    setSkillName("");
    setSkillType("Technical Skills");
    setEditingSkill(null);
  };

  const editCategory = (category) => {
    setEditingCategory(category.id);
    setCategoryName(category.name);
    setCategoryDescription(category.description);
  };

  const editSkill = (skill) => {
    setEditingSkill(skill.id);
    setSkillName(skill.name);
    setSkillType(skill.type);
  };

  const deleteCategory = (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;
    saveCategories(categories.filter((item) => item.id !== id));
  };

  const deleteSkill = (id) => {
    if (!window.confirm("Are you sure you want to delete this skill?")) return;
    saveSkills(skills.filter((item) => item.id !== id));
  };

  const filteredCategories = categories.filter((item) =>
    item.name.toLowerCase().includes(categorySearch.toLowerCase())
  );

  const filteredSkills = skills.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(skillSearch.toLowerCase());

    const matchesType =
      skillFilter === "All" || item.type === skillFilter;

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
        actions={[{ label: "Log Out", to: "/login", variant: "login" }]}
      />

      <main className="categories-container">
        <section className="categories-heading">
          <p className="categories-eyebrow">ADMINISTRATION</p>
          <h1>Categories & Skills Management</h1>
          <p>Manage the categories and skills available on the platform.</p>
        </section>

        <div className="categories-demo-notice">
          ⓘ These are demonstration settings stored in this browser.
          Backend integration is required to share changes with students.
        </div>

        <section className="management-section">
          <div className="management-section-heading">
            <div>
              <h2>Categories Management</h2>
              <p>Manage the activity categories used when students submit records.</p>
            </div>
            <span className="management-count">{categories.length} Categories</span>
          </div>

          <form className="management-form" onSubmit={handleCategorySubmit}>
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
                  <p>{category.description || "No description provided."}</p>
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
                    Delete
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
              <p>Manage the technical and soft skills available to students.</p>
            </div>
            <span className="management-count">{skills.length} Skills</span>
          </div>

          <form className="management-form" onSubmit={handleSkillSubmit}>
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
                  <span className={`skill-type-tag ${skill.type === "Soft Skills" ? "soft-skill-tag" : ""}`}>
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
                    Delete
                  </button>
                </div>
              </div>
            ))}

            {filteredSkills.length === 0 && (
              <p className="management-empty">No skills found.</p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default CategoriesManagement;
