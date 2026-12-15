import mongoose from "mongoose";

import Document from "../models/Document.js";
import DocumentVersion from "../models/DocumentVersion.js";

import {
    createSnapshot
} from "../services/versionService.js";

import {
    restoreDocumentVersion
} from "../sockets/collaboration.js";

async function getOwnedDocument(id, userId) {
    if (!mongoose.isValidObjectId(id)) {
        return null;
    }

    return Document.findOne({
        _id: id,
        owner: userId
    });
}

// GET VERSION HISTORY

export const getVersions = async (req, res) => {
    try {
        const document = await getOwnedDocument(
            req.params.id,
            req.user._id
        );

        if (!document) {
            return res.status(404).json({
                message: "Document not found or access denied"
            });
        }

        const versions = await DocumentVersion.find({
            document: document._id
        })
            .select("-content")
            .populate("createdBy", "name")
            .sort({ createdAt: -1 })
            .limit(100);

        res.json(versions);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET SINGLE VERSION

export const getVersion = async (req, res) => {
    try {
        const { id, versionId } = req.params;

        const document = await getOwnedDocument(
            id,
            req.user._id
        );

        if (!document) {
            return res.status(404).json({
                message: "Document not found or access denied"
            });
        }

        if (!mongoose.isValidObjectId(versionId)) {
            return res.status(400).json({
                message: "Invalid version ID"
            });
        }

        const version = await DocumentVersion.findOne({
            _id: versionId,
            document: id
        }).populate("createdBy", "name");

        if (!version) {
            return res.status(404).json({
                message: "Version not found"
            });
        }

        res.json(version);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// CREATE MANUAL CHECKPOINT

export const createVersion = async (req, res) => {
    try {
        const document = await getOwnedDocument(
            req.params.id,
            req.user._id
        );

        if (!document) {
            return res.status(404).json({
                message: "Document not found or access denied"
            });
        }

        const label =
            typeof req.body.label === "string"
                ? req.body.label.trim().slice(0, 150)
                : "";

        const version = await createSnapshot(
            document._id,
            req.user._id,
            label || "Manual checkpoint",
            "manual"
        );

        await version.populate("createdBy", "name");

        res.status(201).json(version);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// RESTORE PREVIOUS VERSION

export const restoreVersion = async (req, res) => {
    try {
        const { id, versionId } = req.params;

        const document = await getOwnedDocument(
            id,
            req.user._id
        );

        if (!document) {
            return res.status(404).json({
                message: "Document not found or access denied"
            });
        }

        if (!mongoose.isValidObjectId(versionId)) {
            return res.status(400).json({
                message: "Invalid version ID"
            });
        }

        const version = await DocumentVersion.findOne({
            _id: versionId,
            document: id
        });

        if (!version) {
            return res.status(404).json({
                message: "Version not found"
            });
        }

        await restoreDocumentVersion(
            req.app.get("io"),
            id,
            version,
            req.user._id
        );

        res.json({
            success: true,
            message: "Document restored successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};