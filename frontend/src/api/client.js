import { getToken } from "../utils/auth";

const API_BASE = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || data?.message || `Request failed (${response.status})`);
  }

  return data;
}

export const vendorsApi = {
  list: () => request("/vendors"),
  get: (id) => request(`/vendors/${id}`),
  create: (body) => request("/vendors", { method: "POST", body: JSON.stringify(body) }),
  update: (id, body) =>
    request(`/vendors/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  remove: (id) => request(`/vendors/${id}`, { method: "DELETE" }),
  listDocuments: (id) => request(`/vendors/${id}/documents`),
  uploadDocument: (id, body) =>
    request(`/vendors/${id}/documents`, { method: "POST", body: JSON.stringify(body) }),
  updateDocument: (id, body) =>
    request(`/vendors/${id}/documents`, { method: "PUT", body: JSON.stringify(body) }),
};

export const workReqApi = {
  list: () => request("/work-requirement"),
  get: (id) => request(`/work-requirement/${id}`),
  create: (body) =>
    request("/work-requirement", { method: "POST", body: JSON.stringify(body) }),
  update: (id, body) =>
    request(`/work-requirement/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  remove: (id) => request(`/work-requirement/${id}`, { method: "DELETE" }),
  assignVendor: (id, vendorId) =>
    request(`/work-requirement/${id}/assign-vendor`, {
      method: "POST",
      body: JSON.stringify({ vendorId }),
    }),
  recommendVendor: (id) => request(`/work-requirement/${id}/recommend-vendor`),
};

export const authApi = {
  login: (body) => request("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  signup: (body) => request("/auth/signup", { method: "POST", body: JSON.stringify(body) }),
};

export const healthCheck = () => request("/health");