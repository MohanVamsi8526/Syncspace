import mongoose from "mongoose";
import Document from "../models/Document.js";

const colors = ["sage", "peach", "lavender", "sand"];

function getPermission(document, userId) {
    if (String(document.owner) === String(userId)) {
        return "owner";
    }

    return document.collaborators.find(
        member => String(member.user) === String(userId)
    )?.role;
}

export const createDocument = async (req, res) => {
    try {
        const { title, color } = req.body;

        const document = await Document.create({
            title:
                typeof title === "string" && title.trim()
                    ? title.trim()
                    : "Untitled document",

            owner: req.user._id,

            color: colors.includes(color)
                ? color
                : colors[Math.floor(Math.random() * colors.length)]
        });

        res.status(201).json({
            ...document.toObject(),
            permission: "owner"
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

export const getDocuments = async (req, res) => {
    try {
        const documents = await Document.find({
            $or: [
                { owner: req.user._id },
                { "collaborators.user": req.user._id }
            ]
        })
            .select("-content -yjsState")
            .sort({ updatedAt: -1 });

        res.json(
            documents.map(document => ({
                ...document.toObject(),
                permission: getPermission(
                    document,
                    req.user._id
                )
            }))
        );

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

export const getDocument = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid document ID"
            });
        }

        const document = await Document.findOne({
            _id: req.params.id,
            $or: [
                { owner: req.user._id },
                { "collaborators.user": req.user._id }
            ]
        });

        if (!document) {
            return res.status(404).json({
                message: "Document not found or access denied"
            });
        }

        res.json({
            ...document.toObject(),
            permission: getPermission(
                document,
                req.user._id
            )
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

export const updateDocument = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid document ID"
            });
        }

        const updates = {};

        if (typeof req.body.title === "string") {
            updates.title =
                req.body.title.trim() ||
                "Untitled document";
        }

        if (typeof req.body.isFavorite === "boolean") {
            updates.isFavorite = req.body.isFavorite;
        }

        if (colors.includes(req.body.color)) {
            updates.color = req.body.color;
        }

        if (req.body.content !== undefined) {
            return res.status(400).json({
                message: "Content is managed through collaboration"
            });
        }

        const document = await Document.findOneAndUpdate(
            {
                _id: req.params.id,
                owner: req.user._id
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!document) {
            return res.status(404).json({
                message: "Document not found or access denied"
            });
        }

        res.json({
            ...document.toObject(),
            permission: "owner"
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

export const deleteDocument = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid document ID"
            });
        }

        const document = await Document.findOneAndDelete({
            _id: req.params.id,
            owner: req.user._id
        });

        if (!document) {
            return res.status(404).json({
                message: "Document not found or access denied"
            });
        }

        const io = req.app.get("io");

        if (io) {
            io.in(`document:${document._id}`)
                .disconnectSockets(true);
        }

        res.json({
            message: "Document deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};