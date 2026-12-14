const BASE_URL = import.meta.env.VITE_API_URL || "/api";

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
}

async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || `Request failed with status ${res.status}`);
  }
  return data;
}

/* AUTH */
export async function loginUser(loginId, password) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ loginId, password })
  });
  if (!res.ok) throw new Error((await res.json()).message || "Login failed");
  return res.json();
}

export async function registerUser(data) {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error((await res.json()).message || "Registration failed");
  return res.json();
}

export async function getPendingRegistrations() {
  const res = await fetch(`${BASE_URL}/auth/pending`, { headers: getAuthHeaders() });
  return handleResponse(res);
}

export async function getApprovedUsers() {
  const res = await fetch(`${BASE_URL}/auth/approved`, { headers: getAuthHeaders() });
  return handleResponse(res);
}

export async function getRejectedUsers() {
  const res = await fetch(`${BASE_URL}/auth/rejected`, { headers: getAuthHeaders() });
  return handleResponse(res);
}

export async function approveRegistration(id) {
  const res = await fetch(`${BASE_URL}/auth/approve/${id}`, {
    method: "PUT",
    headers: getAuthHeaders()
  });
  return handleResponse(res);
}

export async function rejectRegistration(id) {
  const res = await fetch(`${BASE_URL}/auth/reject/${id}`, {
    method: "PUT",
    headers: getAuthHeaders()
  });
  return handleResponse(res);
}

export async function deleteUser(id) {
  const res = await fetch(`${BASE_URL}/auth/users/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders()
  });
  return handleResponse(res);
}

export async function updateUserDetails(id, data) {
  const res = await fetch(`${BASE_URL}/auth/users/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(res);
}

export async function forgotPassword(email) {
  const res = await fetch(`${BASE_URL}/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email })
  });
  if (!res.ok) throw new Error((await res.json()).message || "Request failed");
  return res.json();
}

export async function resetPassword(email, otp, newPassword) {
  const res = await fetch(`${BASE_URL}/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, otp, newPassword })
  });
  if (!res.ok) throw new Error((await res.json()).message || "Reset failed");
  return res.json();
}

/* EVENTS */
export async function getEvents() {
  const res = await fetch(`${BASE_URL}/events`, { headers: getAuthHeaders() });
  return handleResponse(res);
}

export async function getCompletedEvents() {
  const res = await fetch(`${BASE_URL}/events/completed`, { headers: getAuthHeaders() });
  return handleResponse(res);
}

export async function createEvent(data) {
  const res = await fetch(`${BASE_URL}/events`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(res);
}

/* NOTIFICATIONS */
export async function getNotifications() {
  const res = await fetch(`${BASE_URL}/notifications`, { headers: getAuthHeaders() });
  return handleResponse(res);
}

/* BOOKINGS */
export async function getBookings() {
  const res = await fetch(`${BASE_URL}/bookings`, { headers: getAuthHeaders() });
  return handleResponse(res);
}

export async function createBooking(data) {
  const res = await fetch(`${BASE_URL}/bookings`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(res);
}

export async function updateBookingStatus(id, status) {
  const res = await fetch(`${BASE_URL}/bookings/${id}/status`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({ status })
  });
  return handleResponse(res);
}

/* HALLS */
export async function getHalls() {
  const res = await fetch(`${BASE_URL}/halls`, { headers: getAuthHeaders() });
  return handleResponse(res);
}

/* LABS */
export async function getLabs() {
  const res = await fetch(`${BASE_URL}/labs`, { headers: getAuthHeaders() });
  return handleResponse(res);
}

export async function getLabBookings() {
  const res = await fetch(`${BASE_URL}/labs/book`, { headers: getAuthHeaders() });
  return handleResponse(res);
}

export async function createLabBooking(data) {
  const res = await fetch(`${BASE_URL}/labs/book`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(res);
}

/* ISSUES & COMPLAINTS */
export async function getIssues() {
  const res = await fetch(`${BASE_URL}/issues`, { headers: getAuthHeaders() });
  return handleResponse(res);
}

export async function createIssue(data) {
  const res = await fetch(`${BASE_URL}/issues`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data)
  });
  return handleResponse(res);
}

export async function updateIssueStatus(id, status) {
  const res = await fetch(`${BASE_URL}/issues/${id}/status`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({ status })
  });
  return handleResponse(res);
}

export async function updateLabBookingStatus(id, status) {
  const res = await fetch(`${BASE_URL}/labs/book/${id}/status`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({ status })
  });
  return handleResponse(res);
}