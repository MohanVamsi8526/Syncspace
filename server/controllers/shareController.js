import mongoose from "mongoose";
import Document from "../models/Document.js";
import User from "../models/User.js";

// Share document
export const shareDocument = async (req, res) => {
    try {
        const { id } = req.params;
        const { email, role } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid document ID"
            });
        }

        if (
            typeof email !== "string" ||
            !["viewer", "editor"].includes(role)
        ) {
            return res.status(400).json({
                message: "Valid email and role required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(404).json({
                message: "User is not registered on SyncSpace"
            });
        }

        if (String(user._id) === String(req.user._id)) {
            return res.status(400).json({
                message: "You already own this document"
            });
        }

        const document = await Document.findOneAndUpdate(
            {
                _id: id,
                owner: req.user._id
            },
            [
                {
                    $set: {
                        collaborators: {
                            $concatArrays: [
                                {
                                    $filter: {
                                        input: {
                                            $ifNull: ["$collaborators", []]
                                        },
                                        as: "member",
                                        cond: {
                                            $ne: ["$$member.user", user._id]
                                        }
                                    }
                                },
                                [{
                                    _id: new mongoose.Types.ObjectId(),
                                    user: user._id,
                                    role
                                }]
                            ]
                        }
                    }
                }
            ],
            { new: true }
        );

        if (!document) {
            return res.status(404).json({
                message: "Document not found"
            });
        }

        // Force affected sessions to reconnect with new permissions.
        const io = req.app.get("io");

        if (io) {
            const sockets = await io
                .in(`document:${id}`)
                .fetchSockets();

            for (const socket of sockets) {
                if (
                    String(socket.data.userId) ===
                    String(user._id)
                ) {
                    socket.disconnect(true);
                }
            }
        }

        res.json({
            message: "Document shared successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Get collaborators
export const getCollaborators = async (req, res) => {
    try {
        const document = await Document.findOne({
            _id: req.params.id,
            owner: req.user._id
        }).populate(
            "collaborators.user",
            "name email"
        );

        if (!document) {
            return res.status(404).json({
                message: "Document not found"
            });
        }

        res.json(document.collaborators);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Remove collaborator
export const removeCollaborator = async (req, res) => {
    try {
        const { id, userId } = req.params;

        const document = await Document.findOneAndUpdate(
            {
                _id: id,
                owner: req.user._id
            },
            {
                $pull: {
                    collaborators: { user: userId }
                }
            },
            { new: true }
        );

        if (!document) {
            return res.status(404).json({
                message: "Document not found"
            });
        }

        const io = req.app.get("io");

        if (io) {
            const sockets = await io
                .in(`document:${id}`)
                .fetchSockets();

            for (const socket of sockets) {
                if (
                    String(socket.data.userId) === userId
                ) {
                    socket.disconnect(true);
                }
            }
        }

        res.json({
            message: "Collaborator removed"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};