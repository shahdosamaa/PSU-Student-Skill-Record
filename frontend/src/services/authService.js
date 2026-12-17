import { apiRequest } from "./api";

const AUTH_ENDPOINT = "/api/v1/auth";

// Register
export function register(userData) {
  return apiRequest(`${AUTH_ENDPOINT}/register`, {
    method: "POST",
    body: JSON.stringify({
      fullName: userData.fullName,
      email: userData.email,
      password: userData.password,
    }),
  });
}

// Login
export function login(credentials) {
  return apiRequest(`${AUTH_ENDPOINT}/login`, {
    method: "POST",
    body: JSON.stringify({
      email: credentials.email,
      password: credentials.password,
    }),
  });
}
