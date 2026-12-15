import { getToken } from "./auth";

const API_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api";

export async function generateAIInsights(
    documentId,
    action,
    signal
) {
    const response = await fetch(
        `${API_URL}/documents/${documentId}/ai`,

        {
            method: "POST",

            headers: {
                "Content-Type": "application/json",

                Authorization: `Bearer ${getToken()}`
            },

            body: JSON.stringify({ action }),

            signal
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Unable to generate AI insights"
        );
    }

    return data;
}