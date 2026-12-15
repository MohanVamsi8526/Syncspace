import { getToken } from "./auth";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

async function request(endpoint = "", options = {}) {
  const response = await fetch(
    `${API_URL}/documents${endpoint}`,
    {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
        ...options.headers,
      },
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to complete request"
    );
  }

  return data;
}

export function getDocuments() {
  return request();
}

export function getDocument(id) {
  return request(`/${id}`);
}

export function createDocument(title) {
  return request("", {
    method: "POST",
    body: JSON.stringify({ title }),
  });
}

export function updateDocument(id, updates) {
  return request(`/${id}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
}

export function deleteDocument(id) {
  return request(`/${id}`, {
    method: "DELETE",
  });
}