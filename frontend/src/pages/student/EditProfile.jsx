import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import { universityData, academicYears } from "../../data/universityData";
import { getMyProfile, updateMyProfile } from "../../services/userService";
import "./EditProfile.css";

function EditProfile() {
  const [formData, setFormData] = useState({
    fullName: "",
    university: "Port Said University",
    studentId: "",
    faculty: "",
    department: "",
    academicYear: "",
    email: "",
    bio: "",
    linkedin: "",
    github: "",
    behance: "",
  });

  const [profilePhotoUrl, setProfilePhotoUrl] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  // Clean up temporary image preview URLs
  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Load student data from the backend
  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const response = await getMyProfile();
        const student = response.data;
        const profile = student.studentProfile || {};

        const photoUrl = profile.profilePhotoUrl || "";

        setProfilePhotoUrl(photoUrl);
        setImagePreview(photoUrl);

        setFormData({
          fullName: student.fullName || "",
          university: "Port Said University",
          studentId: profile.studentId || "",
          faculty: profile.faculty || "",
          department: profile.department || "",
          academicYear: profile.academicYear || "",
          email: student.email || "",
          bio: profile.bio || "",
          linkedin: "",
          github: "",
          behance: "",
        });
      } catch (err) {
        setError(err.message || "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const selectedFaculty = universityData.find(
    (item) => item.faculty === formData.faculty,
  );

  const availableDepartments = selectedFaculty?.departments || [];

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSaved(false);
    setError("");
  };

  const handleFacultyChange = (e) => {
    const selectedValue = e.target.value;

    setFormData((prev) => ({
      ...prev,
      faculty: selectedValue,
      department: "",
    }));

    setSaved(false);
    setError("");
  };

  // Select profile photo and show preview
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    setSaved(false);
    setError("");
  };

  // Cancel selected image and restore the previous photo
  const handleRemoveSelectedImage = () => {
    setSelectedImage(null);
    setImagePreview(profilePhotoUrl);
    setSaved(false);

    const fileInput = document.getElementById("profilePhoto");
    if (fileInput) fileInput.value = "";
  };

  // Save profile data to the backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setSaved(false);
      setError("");

      const profileData = {
        fullName: formData.fullName,
        studentId: formData.studentId || null,
        faculty: formData.faculty || null,
        department: formData.department || null,
        academicYear: formData.academicYear || null,
        bio: formData.bio || null,
      };

      const response = await updateMyProfile(profileData);
      const updatedStudent = response.data;
      const updatedProfile = updatedStudent.studentProfile || {};

      setFormData((prev) => ({
        ...prev,
        fullName: updatedStudent.fullName || prev.fullName,
        studentId: updatedProfile.studentId || "",
        faculty: updatedProfile.faculty || "",
        department: updatedProfile.department || "",
        academicYear: updatedProfile.academicYear || "",
        bio: updatedProfile.bio || "",
      }));

      setSaved(true);
    } catch (err) {
      setError(err.message || "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="edit-profile-page">
      {/* NAVBAR */}
      <Navbar
        links={[
          { label: "Home", to: "/" },
          { label: "My Profile", to: "/profile" },
          { label: "My Records", to: "/my-records" },
          { label: "My Skills", to: "/my-skills" },
        ]}
        actions={[{ label: "Log Out", to: "/login", variant: "text" }]}
      />

      {/* EDIT PROFILE CONTENT */}
      <main className="edit-profile-container">
        <div className="edit-profile-heading">
          <div>
            <Link to="/profile" className="edit-back-link">
              ← Back to My Profile
            </Link>

            <h1>Edit Profile</h1>
            <p>Update your personal information and professional links.</p>
          </div>
        </div>

        {loading ? (
          <p>Loading your profile...</p>
        ) : (
          <form className="edit-profile-form" onSubmit={handleSubmit}>
            {/* PROFILE PHOTO */}
            <section className="edit-section">
              <div className="edit-section-heading">
                <h2>Profile Photo</h2>
                <p>Upload a photo to personalize your profile.</p>
              </div>

              <div className="profile-photo-container">
                <div className="profile-photo-preview">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Profile preview" />
                  ) : (
                    <span className="profile-photo-placeholder">👤</span>
                  )}
                </div>

                <div>
                  <div className="profile-photo-actions">
                    <label htmlFor="profilePhoto" className="edit-save-button">
                      Change Photo
                    </label>

                    <input
                      id="profilePhoto"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="profile-photo-input"
                    />

                    {selectedImage && (
                      <button
                        type="button"
                        onClick={handleRemoveSelectedImage}
                        className="edit-cancel-button"
                      >
                        Cancel Selection
                      </button>
                    )}
                  </div>

                  <p className="profile-photo-hint">
                    Choose an image from your device.
                  </p>

                  {selectedImage && (
                    <p className="profile-photo-selected">
                      Selected: {selectedImage.name}
                    </p>
                  )}
                </div>
              </div>

              {selectedImage && (
                <p className="profile-photo-warning">
                  Preview only. Your photo will be uploaded after storage
                  integration is completed.
                </p>
              )}
            </section>

            {/* PERSONAL INFORMATION */}
            <section className="edit-section">
              <div className="edit-section-heading">
                <h2>Personal Information</h2>
                <p>Manage your basic personal details.</p>
              </div>

              <div className="edit-form-grid">
                <div className="edit-field">
                  <label htmlFor="fullName">Full Name</label>
                  <input
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="edit-field">
                  <label htmlFor="email">University Email</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    readOnly
                  />
                </div>
              </div>
            </section>

            {/* ACADEMIC INFORMATION */}
            <section className="edit-section">
              <div className="edit-section-heading">
                <h2>Academic Information</h2>
                <p>Your university and academic details.</p>
              </div>

              <div className="edit-form-grid">
                <div className="edit-field">
                  <label htmlFor="university">University</label>
                  <input
                    id="university"
                    name="university"
                    value={formData.university}
                    disabled
                  />
                </div>

                <div className="edit-field">
                  <label htmlFor="studentId">Student ID</label>
                  <input
                    id="studentId"
                    name="studentId"
                    type="text"
                    value={formData.studentId}
                    onChange={handleChange}
                    placeholder="Enter your university ID"
                  />
                </div>

                <div className="edit-field">
                  <label htmlFor="faculty">Faculty</label>
                  <select
                    id="faculty"
                    name="faculty"
                    value={formData.faculty}
                    onChange={handleFacultyChange}
                    required
                  >
                    <option value="">Select Faculty</option>

                    {universityData.map((item) => (
                      <option key={item.faculty} value={item.faculty}>
                        {item.faculty}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="edit-field">
                  <label htmlFor="department">Department</label>
                  <select
                    id="department"
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    disabled={availableDepartments.length === 0}
                    required
                  >
                    <option value="">Select Department</option>

                    {availableDepartments.map((department) => (
                      <option key={department} value={department}>
                        {department}
                      </option>
                    ))}
                  </select>

                  {availableDepartments.length === 0 && (
                    <span className="edit-field-hint">
                      Department list is not available yet.
                    </span>
                  )}
                </div>

                <div className="edit-field">
                  <label htmlFor="academicYear">Academic Year</label>
                  <select
                    id="academicYear"
                    name="academicYear"
                    value={formData.academicYear}
                    onChange={handleChange}
                  >
                    <option value="">Select Academic Year</option>

                    {academicYears.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* ABOUT ME */}
            <section className="edit-section">
              <div className="edit-section-heading">
                <h2>About Me</h2>
                <p>Introduce yourself and highlight your interests.</p>
              </div>

              <div className="edit-field">
                <label htmlFor="bio">Short Bio</label>
                <textarea
                  id="bio"
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="Write a short introduction about yourself..."
                  maxLength={300}
                  rows={4}
                />

                <span className="edit-field-hint">Maximum 300 characters.</span>
              </div>
            </section>

            {/* PROFESSIONAL LINKS */}
            <section className="edit-section">
              <div className="edit-section-heading">
                <h2>Professional Links</h2>
                <p>Add links to your professional profiles.</p>
              </div>

              <div className="edit-form-grid">
                <div className="edit-field">
                  <label htmlFor="linkedin">LinkedIn URL</label>
                  <input
                    id="linkedin"
                    name="linkedin"
                    type="url"
                    value={formData.linkedin}
                    onChange={handleChange}
                    placeholder="https://www.linkedin.com/in/..."
                  />
                </div>

                <div className="edit-field">
                  <label htmlFor="github">GitHub URL</label>
                  <input
                    id="github"
                    name="github"
                    type="url"
                    value={formData.github}
                    onChange={handleChange}
                    placeholder="https://github.com/..."
                  />
                </div>

                <div className="edit-field">
                  <label htmlFor="behance">Behance URL</label>
                  <input
                    id="behance"
                    name="behance"
                    type="url"
                    value={formData.behance}
                    onChange={handleChange}
                    placeholder="https://www.behance.net/..."
                  />
                </div>
              </div>
            </section>

            {/* FORM ACTIONS */}
            <div className="edit-profile-actions">
              <Link to="/profile" className="edit-cancel-button">
                Cancel
              </Link>

              <button
                type="submit"
                className="edit-save-button"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>

            {saved && (
              <p className="edit-save-message">
                Your profile has been updated successfully!
              </p>
            )}

            {error && (
              <p className="edit-save-message" role="alert">
                {error}
              </p>
            )}
          </form>
        )}
      </main>
    </div>
  );
}

export default EditProfile;
