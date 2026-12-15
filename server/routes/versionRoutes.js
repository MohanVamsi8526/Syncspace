import express from "express";

import {
    getVersions,
    getVersion,
    createVersion,
    restoreVersion
} from "../controllers/versionController.js";

import {
    protect
} from "../middleware/authMiddleware.js";

const router = express.Router({
    mergeParams: true
});

router.use(protect);

router.route("/")
    .get(getVersions)
    .post(createVersion);

router.get(
    "/:versionId",
    getVersion
);

router.post(
    "/:versionId/restore",
    restoreVersion
);

export default router;