import { getToken } from "./auth";

const API_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api";

async function request(path, method, body) {
    const response = await fetch(
        `${API_URL}/documents${path}`,
        {
            method,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${getToken()}`
            },
            body: body
                ? JSON.stringify(body)
                : undefined
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Request failed"
        );
    }

    return data;
}

export function shareDocument(id, email, role) {
    return request(`/${id}/share`, "POST", {
        email,
        role
    });
}

export function getCollaborators(id) {
    return request(`/${id}/share`, "GET");
}

export function removeCollaborator(id, userId) {
    return request(
        `/${id}/share/${userId}`,
        "DELETE"
    );
}