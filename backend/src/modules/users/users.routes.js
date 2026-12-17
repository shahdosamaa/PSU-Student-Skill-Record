import { Router } from "express";

import {
  getMe,
  updateMe,
  getUser,
  getUsers,
  changeUserStatus,
  uploadProfilePhoto,
  removeProfilePhoto,
} from "./users.controller.js";

import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";
import { updateProfileSchema, userIdSchema, updateUserStatusSchema, } from "./users.validation.js";

import uploadProfilePhotoMiddleware from "../../middlewares/uploadProfilePhoto.js";

const router = Router();

// Get current user's profile
router.get("/me", authenticate, getMe);

// Update current user's profile
router.patch("/me", authenticate, validate(updateProfileSchema), updateMe);

// Upload profile photo for current user
router.post(
  "/me/profile-photo",
  authenticate,
  authorize("STUDENT"),
  uploadProfilePhotoMiddleware.single("profilePhoto"),
  uploadProfilePhoto,
);

// Remove profile photo for current user
router.delete(
  "/me/profile-photo",
  authenticate,
  authorize("STUDENT"),
  removeProfilePhoto,
);
// Get all users - Admin only
router.get(
  "/",
  authenticate,
  authorize("ADMIN"),
  getUsers
);

// Activate or deactivate a student - Admin only
router.patch(
  "/:id/status",
  authenticate,
  authorize("ADMIN"),
  validate(userIdSchema, "params"),
  validate(updateUserStatusSchema),
  changeUserStatus
);
// Only Admin can access another user's account data
router.get(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  validate(userIdSchema, "params"),
  getUser,
);

export default router;
