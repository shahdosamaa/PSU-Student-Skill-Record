
import { Router } from "express";

import {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deactivateCategory,
} from "./categories.controller.js";

import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";

import {
  createCategorySchema,
  updateCategorySchema,
  categoryIdSchema,
} from "./categories.validation.js";

const router = Router();

// Get all active categories
router.get("/", getCategories);

// Get one category
router.get(
  "/:id",
  validate(categoryIdSchema, "params"),
  getCategory
);

// Create category - Admin only
router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  validate(createCategorySchema),
  createCategory
);

// Update category - Admin only
router.patch(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  validate(categoryIdSchema, "params"),
  validate(updateCategorySchema),
  updateCategory
);

// Deactivate category - Admin only
router.patch(
  "/:id/deactivate",
  authenticate,
  authorize("ADMIN"),
  validate(categoryIdSchema, "params"),
  deactivateCategory
);

export default router;
