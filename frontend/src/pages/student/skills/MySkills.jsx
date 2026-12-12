import { useState } from "react";
import Navbar from "../../../components/layout/Navbar";
import "./MySkills.css";

const skillOptions = {
  "Technical Skills": [
    "Python",
    "Java",
    "JavaScript",
    "C++",
    "HTML",
    "CSS",
    "React",
    "Node.js",
    "SQL",
    "Database Design",
    "Data Analysis",
    "Machine Learning",
    "UI/UX Design",
    "Git & GitHub",
  ],
  "Soft Skills": [
    "Communication",
    "Teamwork",
    "Problem Solving",
    "Leadership",
    "Time Management",
    "Critical Thinking",
    "Adaptability",
    "Creativity",
    "Presentation Skills",
    "Decision Making",
  ],
};

const getSavedSkills = () => {
  try {
    const savedSkills = localStorage.getItem("studentSkills");

    if (savedSkills) {
      const parsedSkills = JSON.parse(savedSkills);
      return Array.isArray(parsedSkills) ? parsedSkills : [];
    }

    return [];
  } catch (error) {
    console.error("Error loading skills:", error);
    return [];
  }
};

function MySkills() {
  const [skills, setSkills] = useState(getSavedSkills);
  const [selectedType, setSelectedType] = useState("Technical Skills");
  const [selectedSkill, setSelectedSkill] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const availableSkills = skillOptions[selectedType].filter(
    (skill) =>
      !skills.some((item) => item.name === skill && item.type === selectedType),
  );

  const handleAddSkill = (event) => {
    event.preventDefault();

    if (!selectedSkill) {
      setError("Please select a skill first.");
      return;
    }

    const alreadyExists = skills.some(
      (item) => item.name === selectedSkill && item.type === selectedType,
    );

    if (alreadyExists) {
      setError("You have already added this skill.");
      return;
    }

    const newSkill = {
      id: Date.now(),
      name: selectedSkill,
      type: selectedType,
    };

    const updatedSkills = [...skills, newSkill];

    setSkills(updatedSkills);

    localStorage.setItem("studentSkills", JSON.stringify(updatedSkills));

    setSelectedSkill("");
    setError("");
    setSuccessMessage("Skill added successfully!");

    setTimeout(() => {
      setSuccessMessage("");
    }, 2500);
  };

  const handleDeleteSkill = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this skill?",
    );

    if (!confirmed) return;

    const updatedSkills = skills.filter((skill) => skill.id !== id);

    setSkills(updatedSkills);

    localStorage.setItem("studentSkills", JSON.stringify(updatedSkills));
  };

  const technicalSkills = skills.filter(
    (skill) => skill.type === "Technical Skills",
  );

  const softSkills = skills.filter((skill) => skill.type === "Soft Skills");

  return (
    <div className="my-skills-page">
      <Navbar
        links={[
          { label: "Home", to: "/" },
          { label: "My Profile", to: "/profile" },
          { label: "My Records", to: "/my-records" },
          { label: "My Skills", to: "/my-skills" },
        ]}
        actions={[{ label: "Log Out", to: "/login", variant: "text" }]}
      />

      <main className="skills-container">
        {/* Page Heading */}
        <section className="skills-heading">
          <span className="skills-eyebrow">STUDENT DEVELOPMENT</span>

          <h1>My Skills</h1>

          <p>
            Build your professional skill set by adding the technical and soft
            skills you have developed.
          </p>
        </section>

        {/* Skills Statistics */}
        <section className="skills-stats">
          <div className="skill-stat-card">
            <span className="skill-stat-icon">✦</span>
            <div>
              <p>Total Skills</p>
              <strong>{skills.length}</strong>
            </div>
          </div>

          <div className="skill-stat-card">
            <span className="skill-stat-icon technical-stat-icon">◈</span>
            <div>
              <p>Technical Skills</p>
              <strong>{technicalSkills.length}</strong>
            </div>
          </div>

          <div className="skill-stat-card">
            <span className="skill-stat-icon soft-stat-icon">♧</span>
            <div>
              <p>Soft Skills</p>
              <strong>{softSkills.length}</strong>
            </div>
          </div>
        </section>

        {/* Add Skill */}
        <section className="add-skill-section">
          <div className="skills-section-heading">
            <div>
              <span className="skills-section-number">01</span>
              <h2>Add a New Skill</h2>
              <p>Select a skill from the available predefined list.</p>
            </div>
          </div>

          <form className="add-skill-form" onSubmit={handleAddSkill}>
            <div className="skill-form-field">
              <label htmlFor="skillType">Skill Type</label>

              <select
                id="skillType"
                value={selectedType}
                onChange={(event) => {
                  setSelectedType(event.target.value);
                  setSelectedSkill("");
                  setError("");
                }}
              >
                <option value="Technical Skills">Technical Skills</option>
                <option value="Soft Skills">Soft Skills</option>
              </select>
            </div>

            <div className="skill-form-field">
              <label htmlFor="skillName">Select Skill</label>

              <select
                id="skillName"
                value={selectedSkill}
                onChange={(event) => {
                  setSelectedSkill(event.target.value);
                  setError("");
                }}
              >
                <option value="">Choose a skill</option>

                {availableSkills.map((skill) => (
                  <option key={skill} value={skill}>
                    {skill}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="add-skill-button"
              disabled={!selectedSkill}
            >
              + Add Skill
            </button>
          </form>

          {error && <p className="skill-error">{error}</p>}

          {successMessage && <p className="skill-success">{successMessage}</p>}
        </section>

        {/* Current Skills */}
        <section className="current-skills-section">
          <div className="skills-section-heading">
            <div>
              <span className="skills-section-number">02</span>
              <h2>Your Skills</h2>
              <p>Manage the skills included in your student profile.</p>
            </div>
          </div>

          <div className="skills-groups">
            {/* Technical Skills */}
            <div className="skill-group-card">
              <div className="skill-group-heading">
                <div className="skill-group-icon technical-group-icon">◈</div>

                <div>
                  <h3>Technical Skills</h3>
                  <span>{technicalSkills.length} Skills</span>
                </div>
              </div>

              {technicalSkills.length > 0 ? (
                <div className="skills-list">
                  {technicalSkills.map((skill) => (
                    <div className="skill-item" key={skill.id}>
                      <span>{skill.name}</span>

                      <button
                        type="button"
                        onClick={() => handleDeleteSkill(skill.id)}
                        aria-label={`Remove ${skill.name}`}
                        title="Remove skill"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="skills-empty">
                  No technical skills added yet.
                </div>
              )}
            </div>

            {/* Soft Skills */}
            <div className="skill-group-card">
              <div className="skill-group-heading">
                <div className="skill-group-icon soft-group-icon">♧</div>

                <div>
                  <h3>Soft Skills</h3>
                  <span>{softSkills.length} Skills</span>
                </div>
              </div>

              {softSkills.length > 0 ? (
                <div className="skills-list">
                  {softSkills.map((skill) => (
                    <div className="skill-item" key={skill.id}>
                      <span>{skill.name}</span>

                      <button
                        type="button"
                        onClick={() => handleDeleteSkill(skill.id)}
                        aria-label={`Remove ${skill.name}`}
                        title="Remove skill"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="skills-empty">No soft skills added yet.</div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default MySkills;
