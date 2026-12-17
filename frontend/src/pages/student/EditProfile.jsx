import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import { academicYears } from "../../data/universityData";
import {
  getMyProfile,
  updateMyProfile,
  uploadProfilePhoto,
  removeProfilePhoto,
} from "../../services/userService";
import { apiRequest } from "../../services/api";
import "./EditProfile.css";

const PROFESSIONAL_PLATFORMS = [
  {
    key: "linkedin",
    platform: "LINKEDIN",
    label: "LinkedIn",
    placeholder: "https://www.linkedin.com/in/...",
  },
  {
    key: "github",
    platform: "GITHUB",
    label: "GitHub",
    placeholder: "https://github.com/...",
  },
  {
    key: "behance",
    platform: "BEHANCE",
    label: "Behance",
    placeholder: "https://www.behance.net/...",
  },
];

function EditProfile() {
  const [formData, setFormData] = useState({
    fullName: "",
    university: "Port Said University",
    studentId: "",
    facultyId: "",
    departmentId: "",
    academicYear: "",
    email: "",
    bio: "",
  });

  const [faculties, setFaculties] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [professionalLinks, setProfessionalLinks] = useState({
    linkedin: "",
    github: "",
    behance: "",
  });
  const [savedLinks, setSavedLinks] = useState([]);

  const [profilePhotoUrl, setProfilePhotoUrl] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [removePhotoRequested, setRemovePhotoRequested] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [showRemovePhotoModal, setShowRemovePhotoModal] = useState(false);

  const selectedFaculty = useMemo(
    () => faculties.find((faculty) => faculty.id === formData.facultyId),
    [faculties, formData.facultyId],
  );

  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const [profileResponse, facultiesResponse, linksResponse] =
          await Promise.all([
            getMyProfile(),
            apiRequest("/api/v1/faculties"),
            apiRequest("/api/v1/professional-links"),
          ]);

        const student = profileResponse.data;
        const profile = student.studentProfile || {};
        const facultyList = facultiesResponse.data || [];
        const links = linksResponse.data || [];

        setFaculties(facultyList);
        setSavedLinks(links);

        const photoUrl = profile.profilePhotoUrl || "";
        setProfilePhotoUrl(photoUrl);
        setImagePreview(photoUrl);

        setFormData({
          fullName: student.fullName || "",
          university: "Port Said University",
          studentId: profile.studentId || "",
          facultyId: profile.facultyId || "",
          departmentId: profile.departmentId || "",
          academicYear: profile.academicYear || "",
          email: student.email || "",
          bio: profile.bio || "",
        });

        setProfessionalLinks({
          linkedin:
            links.find((link) => link.platform === "LINKEDIN")?.url || "",
          github: links.find((link) => link.platform === "GITHUB")?.url || "",
          behance: links.find((link) => link.platform === "BEHANCE")?.url || "",
        });

        if (profile.facultyId) {
          const departmentsResponse = await apiRequest(
            `/api/v1/faculties/${profile.facultyId}/departments`,
          );
          setDepartments(departmentsResponse.data || []);
        } else {
          setDepartments([]);
        }
      } catch (err) {
        setError(err.message || "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    setSaved(false);
    setError("");
  };

  const handleFacultyChange = async (event) => {
    const facultyId = event.target.value;

    setFormData((previous) => ({
      ...previous,
      facultyId,
      departmentId: "",
    }));
    setDepartments([]);
    setSaved(false);
    setError("");

    if (!facultyId) return;

    try {
      const response = await apiRequest(
        `/api/v1/faculties/${facultyId}/departments`,
      );
      setDepartments(response.data || []);
    } catch (err) {
      setError(err.message || "Failed to load departments.");
    }
  };

  const handleProfessionalLinkChange = (event) => {
    const { name, value } = event.target;
    setProfessionalLinks((previous) => ({ ...previous, [name]: value }));
    setSaved(false);
    setError("");
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG, and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image size must not exceed 2 MB.");
      event.target.value = "";
      return;
    }

    setSelectedImage(file);
    setRemovePhotoRequested(false);
    setImagePreview(URL.createObjectURL(file));
    setSaved(false);
    setError("");
  };

  const handleRemoveSelectedImage = () => {
    setSelectedImage(null);
    setImagePreview(removePhotoRequested ? "" : profilePhotoUrl);
    setSaved(false);
    setError("");

    const fileInput = document.getElementById("profilePhoto");
    if (fileInput) fileInput.value = "";
  };

  const handleRemoveProfilePhoto = () => {
    if (profilePhotoUrl && !removePhotoRequested) {
      setShowRemovePhotoModal(true);
    }
  };

  // This only marks the photo for removal. The DELETE request is sent
  // later, when the user clicks Save Changes.
  const confirmRemoveProfilePhoto = () => {
    setRemovePhotoRequested(true);
    setImagePreview("");
    setSelectedImage(null);
    setShowRemovePhotoModal(false);
    setSaved(false);
    setError("");

    const fileInput = document.getElementById("profilePhoto");
    if (fileInput) fileInput.value = "";
  };

  const saveProfessionalLinks = async () => {
    const refreshedLinks = [...savedLinks];

    for (const item of PROFESSIONAL_PLATFORMS) {
      const url = professionalLinks[item.key].trim();
      const existing = refreshedLinks.find(
        (link) => link.platform === item.platform,
      );

      if (url) {
        if (existing) {
          const response = await apiRequest(
            `/api/v1/professional-links/${existing.id}`,
            {
              method: "PATCH",
              body: JSON.stringify({ url }),
            },
          );
          const index = refreshedLinks.findIndex(
            (link) => link.id === existing.id,
          );
          if (index !== -1) refreshedLinks[index] = response.data;
        } else {
          const response = await apiRequest("/api/v1/professional-links", {
            method: "POST",
            body: JSON.stringify({ platform: item.platform, url }),
          });
          refreshedLinks.push(response.data);
        }
      } else if (existing) {
        await apiRequest(`/api/v1/professional-links/${existing.id}`, {
          method: "DELETE",
        });
        const index = refreshedLinks.findIndex(
          (link) => link.id === existing.id,
        );
        if (index !== -1) refreshedLinks.splice(index, 1);
      }
    }

    setSavedLinks(refreshedLinks);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setSaved(false);
      setError("");

      // Apply photo removal only after Save Changes is clicked.
      if (removePhotoRequested) {
        await removeProfilePhoto();
        setProfilePhotoUrl("");
        setRemovePhotoRequested(false);
      }

      // Upload a newly selected photo through its dedicated endpoint.
      if (selectedImage) {
        const photoResponse = await uploadProfilePhoto(selectedImage);
        const uploadedPhotoUrl = photoResponse.data?.profilePhotoUrl;

        if (!uploadedPhotoUrl) {
          throw new Error(
            "Photo upload succeeded, but no photo URL was returned.",
          );
        }

        setProfilePhotoUrl(uploadedPhotoUrl);
        setImagePreview(uploadedPhotoUrl);
        setSelectedImage(null);

        const fileInput = document.getElementById("profilePhoto");
        if (fileInput) fileInput.value = "";
      }

      // The profile endpoint accepts IDs, not faculty/department names.
      // The photo URL is managed by the dedicated photo endpoints.
      const profileData = {
        fullName: formData.fullName.trim(),
        studentId: formData.studentId.trim() || null,
        facultyId: formData.facultyId || null,
        departmentId: formData.departmentId || null,
        academicYear: formData.academicYear || null,
        bio: formData.bio.trim() || null,
      };

      const profileResponse = await updateMyProfile(profileData);
      const updatedStudent = profileResponse.data;
      const updatedProfile = updatedStudent.studentProfile || {};

      setFormData((previous) => ({
        ...previous,
        fullName: updatedStudent.fullName || previous.fullName,
        studentId: updatedProfile.studentId || "",
        facultyId: updatedProfile.facultyId || "",
        departmentId: updatedProfile.departmentId || "",
        academicYear: updatedProfile.academicYear || "",
        bio: updatedProfile.bio || "",
      }));

      await saveProfessionalLinks();

      setSaved(true);
    } catch (err) {
      setError(err.message || "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="edit-profile-page">
      <Navbar
        links={[
          { label: "Home", to: "/" },
          { label: "My Profile", to: "/profile" },
          { label: "My Records", to: "/my-records" },
          { label: "My Skills", to: "/my-skills" },
        ]}
        actions={[{ label: "Log Out", to: "/login", variant: "text" }]}
      />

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
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageChange}
                      className="profile-photo-input"
                    />

                    {selectedImage && (
                      <button
                        type="button"
                        onClick={handleRemoveSelectedImage}
                        className="edit-cancel-button"
                        disabled={saving}
                      >
                        Cancel
                      </button>
                    )}

                    {profilePhotoUrl &&
                      !selectedImage &&
                      !removePhotoRequested && (
                        <button
                          type="button"
                          onClick={handleRemoveProfilePhoto}
                          className="edit-cancel-button"
                          disabled={saving}
                        >
                          Remove Photo
                        </button>
                      )}

                    {removePhotoRequested && (
                      <button
                        type="button"
                        onClick={() => {
                          setRemovePhotoRequested(false);
                          setImagePreview(profilePhotoUrl);
                          setSaved(false);
                        }}
                        className="edit-cancel-button"
                        disabled={saving}
                      >
                        Undo Remove
                      </button>
                    )}
                  </div>

                  <p className="profile-photo-hint">
                    JPG, PNG, or WEBP. Maximum size: 2 MB.
                  </p>

                  {selectedImage && (
                    <p className="profile-photo-selected">
                      Selected: {selectedImage.name}
                    </p>
                  )}

                  {removePhotoRequested && (
                    <p className="profile-photo-selected">
                      Photo will be removed when you save your changes.
                    </p>
                  )}
                </div>
              </div>
            </section>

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
                    value={formData.studentId}
                    onChange={handleChange}
                    placeholder="Enter your university ID"
                  />
                </div>

                <div className="edit-field">
                  <label htmlFor="facultyId">Faculty</label>
                  <select
                    id="facultyId"
                    name="facultyId"
                    value={formData.facultyId}
                    onChange={handleFacultyChange}
                    required
                  >
                    <option value="">Select Faculty</option>
                    {faculties.map((faculty) => (
                      <option key={faculty.id} value={faculty.id}>
                        {faculty.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="edit-field">
                  <label htmlFor="departmentId">Department</label>
                  <select
                    id="departmentId"
                    name="departmentId"
                    value={formData.departmentId}
                    onChange={handleChange}
                    disabled={!formData.facultyId || departments.length === 0}
                    required
                  >
                    <option value="">Select Department</option>
                    {departments.map((department) => (
                      <option key={department.id} value={department.id}>
                        {department.name}
                      </option>
                    ))}
                  </select>

                  {formData.facultyId && departments.length === 0 && (
                    <span className="edit-field-hint">
                      No departments are available for this faculty.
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
                  maxLength={5000}
                  rows={4}
                />
                <span className="edit-field-hint">
                  Maximum 5000 characters.
                </span>
              </div>
            </section>

            <section className="edit-section">
              <div className="edit-section-heading">
                <h2>Professional Links</h2>
                <p>Add links to your professional profiles.</p>
              </div>

              <div className="edit-form-grid">
                {PROFESSIONAL_PLATFORMS.map((item) => (
                  <div className="edit-field" key={item.platform}>
                    <label htmlFor={item.key}>{item.label} URL</label>
                    <input
                      id={item.key}
                      name={item.key}
                      type="url"
                      value={professionalLinks[item.key]}
                      onChange={handleProfessionalLinkChange}
                      placeholder={item.placeholder}
                    />
                  </div>
                ))}
              </div>
            </section>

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

        {showRemovePhotoModal && (
          <div
            className="photo-modal-overlay"
            onClick={() => !saving && setShowRemovePhotoModal(false)}
          >
            <div
              className="photo-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="remove-photo-title"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="photo-modal-icon" aria-hidden="true">
                ?
              </div>
              <h2 id="remove-photo-title">Remove profile photo?</h2>
              <p>
                Are you sure you want to remove your profile photo? The change
                will be applied only after you click Save Changes.
              </p>
              <div className="photo-modal-actions">
                <button
                  type="button"
                  className="photo-modal-cancel"
                  onClick={() => setShowRemovePhotoModal(false)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="photo-modal-remove"
                  onClick={confirmRemoveProfilePhoto}
                  disabled={saving}
                >
                  Remove Photo
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default EditProfile;
