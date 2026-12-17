
import { Router } from "express";

import {
  getMyProfessionalLinks,
  createProfessionalLink,
  updateProfessionalLink,
  deleteProfessionalLink,
} from "./professional-links.controller.js";

import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";

import {
  professionalLinkIdSchema,
  createProfessionalLinkSchema,
  updateProfessionalLinkSchema,
} from "./professional-links.validation.js";

const router = Router();

// All professional links routes require STUDENT authentication
router.use(authenticate, authorize("STUDENT"));

// Get all professional links of the logged-in student
router.get("/", getMyProfessionalLinks);

// Create a professional link
router.post("/", validate(createProfessionalLinkSchema), createProfessionalLink);

// Update a professional link
router.patch(
  "/:id",
  validate(professionalLinkIdSchema, "params"),
  validate(updateProfessionalLinkSchema),
  updateProfessionalLink
);

// Delete a professional link
router.delete(
  "/:id",
  validate(professionalLinkIdSchema, "params"),
  deleteProfessionalLink
);

export default router;
