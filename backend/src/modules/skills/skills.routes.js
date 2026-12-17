
import { Router } from "express";

import {
  getSkills,
  getSkill,
  createSkill,
  updateSkill,
  deactivateSkill,
  getMySkills,
  updateMySkills,
} from "./skills.controller.js";

import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";

import {
  createSkillSchema,
  updateSkillSchema,
  updateMySkillsSchema,
  skillIdSchema,
} from "./skills.validation.js";

const router = Router();

// Public routes
router.get("/", getSkills);

// Student routes
router.get(
  "/my-skills",
  authenticate,
  authorize("STUDENT"),
  getMySkills
);

router.put(
  "/my-skills",
  authenticate,
  authorize("STUDENT"),
  validate(updateMySkillsSchema),
  updateMySkills
);

// Admin routes
router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  validate(createSkillSchema),
  createSkill
);

router.patch(
  "/:id/deactivate",
  authenticate,
  authorize("ADMIN"),
  validate(skillIdSchema, "params"),
  deactivateSkill
);

router.patch(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  validate(skillIdSchema, "params"),
  validate(updateSkillSchema),
  updateSkill
);

// Public route - Get one skill
router.get(
  "/:id",
  validate(skillIdSchema, "params"),
  getSkill
);

export default router;
