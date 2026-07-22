// src/api/adminApi.js
// Centralizes all admin dashboard API calls.
// Assumes the JWT is stored in localStorage under "token" after login —
// adjust getToken() if your app stores it elsewhere (e.g. context/redux).

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function getToken() {
  return localStorage.getItem("authToken");
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.message || `Request failed (${res.status})`);
  }
  return data;
}

// ---- Users ----
export const fetchUsers = () => request("/admin/users");
export const updateUserRole = (id, role) =>
  request(`/admin/users/${id}/role`, {
    method: "PUT",
    body: JSON.stringify({ role }),
  });

// ---- Courses ----
export const fetchCourses = () => request("/courses");
export const createCourse = (payload) =>
  request("/courses", { method: "POST", body: JSON.stringify(payload) });
export const updateCourse = (id, payload) =>
  request(`/courses/${id}`, { method: "PUT", body: JSON.stringify(payload) });
export const deleteCourse = (id) =>
  request(`/courses/${id}`, { method: "DELETE" });

// ---- Modules ----
export const fetchModulesForCourse = (courseId) =>
  request(`/modules/course/${courseId}`);
export const createModule = (payload) =>
  request("/modules", { method: "POST", body: JSON.stringify(payload) });

// ---- Certificates ----
export const fetchAllCertificates = () => request("/certificates");
export const issueCertificate = (payload) =>
  request("/certificates", { method: "POST", body: JSON.stringify(payload) });
