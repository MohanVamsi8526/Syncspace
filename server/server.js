import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { createServer } from "node:http";
import { Server } from "socket.io";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";
import versionRoutes from "./routes/versionRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

import setupCollaboration from "./sockets/collaboration.js";

dotenv.config();

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing");
}

const app = express();
const server = createServer(app);

const CLIENT_URL =
    process.env.CLIENT_URL || "http://localhost:5173";

app.use(cors({
    origin: CLIENT_URL,
    credentials: true
}));

app.use(express.json({
    limit: "5mb"
}));

// API routes

app.use("/api/auth", authRoutes);

app.use(
    "/api/documents/:id/versions",
    versionRoutes
);

app.use(
    "/api/documents/:id/ai",
    aiRoutes
);

app.use("/api/documents", documentRoutes);

// Socket.IO

const io = new Server(server, {
    maxHttpBufferSize: 5 * 1024 * 1024,

    cors: {
        origin: CLIENT_URL,
        credentials: true
    }
});

app.set("io", io);

setupCollaboration(io);

// Health check

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "SyncSpace API is running"
    });
});

app.get("/api/health", (req, res) => {
    res.json({
        status: "healthy",
        uptime: process.uptime()
    });
});

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await connectDB();

        server.listen(PORT, () => {

            console.log(
                `SyncSpace server running on port ${PORT}`
            );

            console.log(
                "Real-time collaboration enabled"
            );

            console.log(
                "Document sharing enabled"
            );

            console.log(
                "Document Time Machine enabled"
            );

            console.log(
                process.env.GROQ_API_KEY
                    ? "SyncSpace AI configured"
                    : "SyncSpace AI: API key missing"
            );
        });

    } catch (error) {

        console.error(
            "Server startup failed:",
            error.message
        );

        process.exit(1);
    }
}

startServer();