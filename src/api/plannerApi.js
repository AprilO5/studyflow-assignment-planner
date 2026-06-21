const API_BASE = "/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || "Something went wrong. Please try again.");
  }

  return response.status === 204 ? null : response.json();
}

export const plannerApi = {
  getCurrentUser: () => request("/me"),
  signup: (credentials) =>
    request("/signup", { method: "POST", body: JSON.stringify(credentials) }),
  login: (credentials) =>
    request("/login", { method: "POST", body: JSON.stringify(credentials) }),
  logout: () => request("/logout", { method: "DELETE" }),
  getCourses: () => request("/courses"),
  createCourse: (course) =>
    request("/courses", { method: "POST", body: JSON.stringify(course) }),
  updateCourse: (id, updates) =>
    request(`/courses/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    }),
  deleteCourse: (id) => request(`/courses/${id}`, { method: "DELETE" }),
  getAssignments: () => request("/assignments"),
  createAssignment: (assignment) =>
    request("/assignments", {
      method: "POST",
      body: JSON.stringify(assignment),
    }),
  updateAssignment: (id, updates) =>
    request(`/assignments/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    }),
  deleteAssignment: (id) =>
    request(`/assignments/${id}`, { method: "DELETE" }),
  getStudySessions: () => request("/study-sessions"),
  createStudySession: (session) =>
    request("/study-sessions", {
      method: "POST",
      body: JSON.stringify(session),
    }),
  updateStudySession: (id, updates) =>
    request(`/study-sessions/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    }),
  deleteStudySession: (id) =>
    request(`/study-sessions/${id}`, { method: "DELETE" }),
  getDashboard: () => request("/dashboard"),
};
