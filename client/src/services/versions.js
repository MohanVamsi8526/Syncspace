import { getToken } from "./auth";

const API_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api";

async function request(
    documentId,
    path = "",
    method = "GET",
    body
) {
    const response = await fetch(
        `${API_URL}/documents/${documentId}/versions${path}`,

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
            data.message || "Version request failed"
        );
    }

    return data;
}

export function getVersions(documentId) {
    return request(documentId);
}

export function getVersion(documentId, versionId) {
    return request(
        documentId,
        `/${versionId}`
    );
}

export function createVersion(documentId, label) {
    return request(
        documentId,
        "",
        "POST",
        { label }
    );
}

export function restoreVersion(documentId, versionId) {
    return request(
        documentId,
        `/${versionId}/restore`,
        "POST"
    );
}