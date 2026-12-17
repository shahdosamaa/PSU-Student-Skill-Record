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
