import express from "express";
import rateLimit from "express-rate-limit";

import { protect } from "../middleware/authMiddleware.js";

import {
    generateInsights
} from "../controllers/aiController.js";

const router = express.Router({
    mergeParams: true
});

const aiLimiter = rateLimit({
    windowMs: 60 * 1000,

    limit: 5,

    standardHeaders: "draft-7",

    legacyHeaders: false,

    keyGenerator: req => String(req.user._id),

    message: {
        message: "Too many AI requests. Please wait a minute."
    }
});

router.post(
    "/",
    protect,
    aiLimiter,
    generateInsights
);

export default router;