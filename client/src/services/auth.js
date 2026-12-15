const API_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api";

async function request(endpoint, options = {}) {

    const token = sessionStorage.getItem(
        "syncspace_token"
    );

    const response = await fetch(
        `${API_URL}${endpoint}`,
        {
            ...options,

            headers: {
                "Content-Type": "application/json",

                ...(token
                    ? {
                        Authorization: `Bearer ${token}`
                    }
                    : {}
                ),

                ...options.headers
            }
        }
    );

    const data = await response.json().catch(
        () => ({})
    );

    if (!response.ok) {
        throw new Error(
            data.message || "Something went wrong."
        );
    }

    return data;
}

// Save session

function saveSession(data) {

    if (!data.token || !data.user) {
        throw new Error(
            "Authentication token was not received."
        );
    }

    sessionStorage.setItem(
        "syncspace_token",
        data.token
    );

    sessionStorage.setItem(
        "syncspace_user",
        JSON.stringify(data.user)
    );

    return data.user;
}

// Register

export async function register(name, email, password) {

    const data = await request("/auth/register", {

        method: "POST",

        body: JSON.stringify({
            name,
            email,
            password
        })
    });

    return saveSession(data);
}

// Login

export async function login(email, password) {

    const data = await request("/auth/login", {

        method: "POST",

        body: JSON.stringify({
            email,
            password
        })
    });

    saveSession(data);

    return data;
}

// Google authentication

export async function googleLogin(credential) {

    const data = await request("/auth/google", {

        method: "POST",

        body: JSON.stringify({
            credential
        })
    });

    return saveSession(data);
}

// Current user

export async function getMe() {

    return request("/auth/me");
}

// Stored user

export function getUser() {

    try {

        return JSON.parse(
            sessionStorage.getItem("syncspace_user") ||
            "null"
        );

    } catch {

        return null;
    }
}

// Token

export function getToken() {

    return sessionStorage.getItem(
        "syncspace_token"
    );
}

// Logout

export function logout() {

    sessionStorage.removeItem(
        "syncspace_token"
    );

    sessionStorage.removeItem(
        "syncspace_user"
    );

    sessionStorage.removeItem(
        "syncspace_pending_email"
    );
}