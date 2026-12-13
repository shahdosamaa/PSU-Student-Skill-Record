import { Router } from "express";

import {
    getMe,
    updateMe,
    getUser
} from "./users.controller.js";

import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";

const router = Router();

// Get current user's profile
router.get("/me", authenticate, getMe);

// Update current user's profile
router.patch("/me", authenticate, updateMe);

// Only Admin can access another user's account data
router.get("/:id", authenticate, authorize("Admin"), getUser);

export default router;