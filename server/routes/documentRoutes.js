import express from "express";

import {
    createDocument,
    getDocuments,
    getDocument,
    updateDocument,
    deleteDocument
} from "../controllers/documentController.js";

import {
    shareDocument,
    getCollaborators,
    removeCollaborator
} from "../controllers/shareController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.route("/")
    .get(getDocuments)
    .post(createDocument);

router.route("/:id/share")
    .post(shareDocument)
    .get(getCollaborators);

router.delete(
    "/:id/share/:userId",
    removeCollaborator
);

router.route("/:id")
    .get(getDocument)
    .patch(updateDocument)
    .delete(deleteDocument);

export default router;