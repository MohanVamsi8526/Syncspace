import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";

const googleClient = new OAuth2Client();

// Generate JWT

function generateToken(userId) {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        {
            expiresIn: "7d",
            algorithm: "HS256"
        }
    );
}

// Format user

function formatUser(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar || "",
        isVerified: user.isVerified
    };
}

// Authentication response

function authResponse(user) {
    return {
        token: generateToken(user._id),
        user: formatUser(user)
    };
}

function normalizeEmail(email) {
    return typeof email === "string"
        ? email.trim().toLowerCase()
        : "";
}

function validEmail(email) {
    return (
        email.length <= 254 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    );
}

// REGISTER

export const register = async (req, res) => {
    try {

        const { name, email, password } = req.body || {};

        const normalizedEmail = normalizeEmail(email);

        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.trim().length > 100 ||
            !validEmail(normalizedEmail) ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                message: "Please enter valid registration details."
            });
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password) > 72
        ) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters and at most 72 bytes."
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "An account already exists with this email."
            });
        }

        const hashedPassword = await bcrypt.hash(
            password,
            12
        );

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            isVerified: false
        });

        return res.status(201).json({
            message: "Account created successfully.",
            ...authResponse(user)
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                message: "An account already exists with this email."
            });
        }

        console.error("Registration error:", error.message);

        return res.status(500).json({
            message: "Registration failed. Please try again."
        });
    }
};

// LOGIN

export const login = async (req, res) => {
    try {

        const { email, password } = req.body || {};

        const normalizedEmail = normalizeEmail(email);

        if (
            !validEmail(normalizedEmail) ||
            typeof password !== "string" ||
            !password ||
            Buffer.byteLength(password) > 72
        ) {
            return res.status(400).json({
                message: "Valid email and password are required."
            });
        }

        const user = await User.findOne({
            email: normalizedEmail
        }).select("+password");

        if (
            !user ||
            !user.password ||
            !(await bcrypt.compare(password, user.password))
        ) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        return res.status(200).json({
            message: "Login successful.",
            ...authResponse(user)
        });

    } catch (error) {

        console.error("Login error:", error.message);

        return res.status(500).json({
            message: "Login failed. Please try again."
        });
    }
};

// GOOGLE AUTHENTICATION

export const googleLogin = async (req, res) => {
    try {

        const { credential } = req.body || {};

        if (
            typeof credential !== "string" ||
            !credential ||
            credential.length > 10000
        ) {
            return res.status(400).json({
                message: "Google credential is required."
            });
        }

        if (!process.env.GOOGLE_CLIENT_ID) {
            return res.status(503).json({
                message: "Google authentication is not configured."
            });
        }

        let payload;

        try {

            const ticket = await googleClient.verifyIdToken({
                idToken: credential,
                audience: process.env.GOOGLE_CLIENT_ID
            });

            payload = ticket.getPayload();

        } catch {

            return res.status(401).json({
                message: "Invalid or expired Google credential."
            });
        }

        if (
            !payload ||
            !payload.sub ||
            payload.email_verified !== true ||
            !validEmail(normalizeEmail(payload.email))
        ) {
            return res.status(401).json({
                message: "Google email could not be verified."
            });
        }

        const email = normalizeEmail(payload.email);

        const authoritativeEmail =
            email.endsWith("@gmail.com") ||
            (
                typeof payload.hd === "string" &&
                email.split("@")[1] ===
                    payload.hd.toLowerCase()
            );

        if (!authoritativeEmail) {
            return res.status(403).json({
                message: "Please use a Gmail or supported Google Workspace account."
            });
        }

        let user = await User.findOne({
            googleId: payload.sub
        });

        if (!user) {

            const existingUser = await User.findOne({
                email
            });

            // Never automatically link accounts by email.

            if (existingUser) {
                return res.status(409).json({
                    message: "An account already exists with this email. Please use your original login method."
                });
            }

            user = await User.create({
                name: String(
                    payload.name || email.split("@")[0]
                ).slice(0, 100),

                email,
                googleId: payload.sub,
                avatar: payload.picture || "",
                isVerified: true
            });

        } else {

            user.name = String(
                payload.name || user.name
            ).slice(0, 100);

            user.avatar = payload.picture || "";
            user.isVerified = true;

            await user.save();
        }

        return res.status(200).json({
            message: "Google authentication successful.",
            ...authResponse(user)
        });

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Account already exists. Please try again."
            });
        }

        console.error(
            "Google authentication error:",
            error.message
        );

        return res.status(500).json({
            message: "Google authentication failed."
        });
    }
};

// CURRENT USER

export const getMe = (req, res) => {

    return res.status(200).json({
        user: formatUser(req.user)
    });
};