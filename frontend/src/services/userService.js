import { apiRequest } from "./api";

// Get current user's profile
export function getMyProfile() {
  return apiRequest("/api/v1/users/me");
}

// Update current user's profile
export function updateMyProfile(profileData) {
  return apiRequest("/api/v1/users/me", {
    method: "PATCH",
    body: JSON.stringify(profileData),
  });
}

// Upload current user's profile photo
export function uploadProfilePhoto(photoFile) {
  const formData = new FormData();

  formData.append("profilePhoto", photoFile);

  return apiRequest("/api/v1/users/me/profile-photo", {
    method: "POST",
    body: formData,
    headers: {},
  });
}

export function removeProfilePhoto() {
  return apiRequest("/api/v1/users/me/profile-photo", {
    method: "DELETE",
  });
}
