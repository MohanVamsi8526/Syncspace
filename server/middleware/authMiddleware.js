import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {

    try {

        const authorization =
            req.headers.authorization;

        if (
            !authorization ||
            !authorization.startsWith("Bearer ")
        ) {
            return res.status(401).json({
                message: "Not authorized. Please log in."
            });
        }

        const token = authorization
            .slice(7)
            .trim();

        if (!token) {
            return res.status(401).json({
                message: "Authentication token is missing."
            });
        }

        let decoded;

        try {

            decoded = jwt.verify(
                token,
                process.env.JWT_SECRET,
                {
                    algorithms: ["HS256"]
                }
            );

        } catch {

            return res.status(401).json({
                message: "Invalid or expired token. Please log in again."
            });
        }

        if (
            !decoded ||
            typeof decoded.id !== "string" ||
            !/^[a-f\d]{24}$/i.test(decoded.id)
        ) {
            return res.status(401).json({
                message: "Invalid authentication token."
            });
        }

        const user = await User.findById(
            decoded.id
        ).select("-password -googleId");

        if (!user) {
            return res.status(401).json({
                message: "User account not found."
            });
        }

        req.user = user;

        next();

    } catch (error) {

        console.error(
            "Authentication error:",
            error.message
        );

        return res.status(500).json({
            message: "Authentication failed."
        });
    }
};