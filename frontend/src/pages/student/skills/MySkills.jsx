import { useEffect, useState } from "react";
import Navbar from "../../../components/layout/Navbar";
import { apiRequest } from "../../../services/api";
import "./MySkills.css";

function MySkills() {
  const [availableSkills, setAvailableSkills] = useState([]);
  const [skills, setSkills] = useState([]);

  const [selectedType, setSelectedType] = useState("TECHNICAL");
  const [selectedSkill, setSelectedSkill] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Load available skills and the student's saved skills.
  useEffect(() => {
    const loadSkills = async () => {
      try {
        setLoading(true);
        setError("");

        const [allSkillsResponse, mySkillsResponse] = await Promise.all([
          apiRequest("/api/v1/skills"),
          apiRequest("/api/v1/skills/my-skills"),
        ]);

        const allSkills = allSkillsResponse.data || [];
        const mySkills = mySkillsResponse.data || [];

        setAvailableSkills(allSkills);

        // The backend returns StudentSkill rows containing a nested skill.
        const savedSkills = mySkills.map((item) => item.skill).filter(Boolean);

        setSkills(savedSkills);
      } catch (err) {
        setError(err.message || "Failed to load skills.");
      } finally {
        setLoading(false);
      }
    };

    loadSkills();
  }, []);

  // Get skills available for the selected type.
  const filteredAvailableSkills = availableSkills.filter(
    (skill) =>
      skill.type === selectedType &&
      !skills.some((item) => item.id === skill.id),
  );

  // Save the complete selected skills list to the backend.
  const saveSkills = async (updatedSkills, successText) => {
    try {
      setSaving(true);
      setError("");
      setSuccessMessage("");

      const response = await apiRequest("/api/v1/skills/my-skills", {
        method: "PUT",
        body: JSON.stringify({
          skillIds: updatedSkills.map((skill) => skill.id),
        }),
      });

      // Use the updated data returned by the backend.
      const savedSkills = (response.data || [])
        .map((item) => item.skill)
        .filter(Boolean);

      setSkills(savedSkills);
      setSuccessMessage(successText);

      setTimeout(() => {
        setSuccessMessage("");
      }, 2500);
    } catch (err) {
      setError(err.message || "Failed to save skills.");
    } finally {
      setSaving(false);
    }
  };

  // Add a skill.
  const handleAddSkill = async (event) => {
    event.preventDefault();

    if (!selectedSkill) {
      setError("Please select a skill first.");
      return;
    }

    if (saving) return;

    const skillToAdd = availableSkills.find(
      (skill) => skill.id === selectedSkill,
    );

    if (!skillToAdd) {
      setError("Selected skill was not found.");
      return;
    }

    const alreadyExists = skills.some((skill) => skill.id === skillToAdd.id);

    if (alreadyExists) {
      setError("You have already added this skill.");
      return;
    }

    const updatedSkills = [...skills, skillToAdd];

    await saveSkills(updatedSkills, "Skill added successfully!");

    setSelectedSkill("");
  };

  // Remove a skill without showing a confirmation alert.
  const handleDeleteSkill = async (id) => {
    if (saving) return;

    const updatedSkills = skills.filter((skill) => skill.id !== id);

    await saveSkills(updatedSkills, "Skill removed successfully!");
  };

  // Separate technical and soft skills.
  const technicalSkills = skills.filter((skill) => skill.type === "TECHNICAL");

  const softSkills = skills.filter((skill) => skill.type === "SOFT");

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
                disabled={loading || saving}
                onChange={(event) => {
                  setSelectedType(event.target.value);
                  setSelectedSkill("");
                  setError("");
                  setSuccessMessage("");
                }}
              >
                <option value="TECHNICAL">Technical Skills</option>
                <option value="SOFT">Soft Skills</option>
              </select>
            </div>

            <div className="skill-form-field">
              <label htmlFor="skillName">Select Skill</label>

              <select
                id="skillName"
                value={selectedSkill}
                disabled={loading || saving}
                onChange={(event) => {
                  setSelectedSkill(event.target.value);
                  setError("");
                }}
              >
                <option value="">Choose a skill</option>

                {filteredAvailableSkills.map((skill) => (
                  <option key={skill.id} value={skill.id}>
                    {skill.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="add-skill-button"
              disabled={!selectedSkill || loading || saving}
            >
              {saving ? "Saving..." : "+ Add Skill"}
            </button>
          </form>

          {loading && <p>Loading skills...</p>}

          {error && <p className="skill-error">{error}</p>}

          {successMessage && <p className="skill-success">{successMessage}</p>}
        </section>

        {/* Current Skills */}
        <section className="current-skills-section">
          <div className="skills-section-heading">
            <div>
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

              {loading ? (
                <div className="skills-empty">Loading skills...</div>
              ) : technicalSkills.length > 0 ? (
                <div className="skills-list">
                  {technicalSkills.map((skill) => (
                    <div className="skill-item" key={skill.id}>
                      <span>{skill.name}</span>

                      <button
                        type="button"
                        onClick={() => handleDeleteSkill(skill.id)}
                        disabled={saving}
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

              {loading ? (
                <div className="skills-empty">Loading skills...</div>
              ) : softSkills.length > 0 ? (
                <div className="skills-list">
                  {softSkills.map((skill) => (
                    <div className="skill-item" key={skill.id}>
                      <span>{skill.name}</span>

                      <button
                        type="button"
                        onClick={() => handleDeleteSkill(skill.id)}
                        disabled={saving}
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
