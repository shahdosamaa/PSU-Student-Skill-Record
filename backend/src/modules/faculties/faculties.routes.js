
import { Router } from "express";

import {
  getFaculties,
  getFaculty,
  getFacultyDepartments,
} from "./faculties.controller.js";

import { validate } from "../../middlewares/validate.js";
import { facultyIdSchema } from "./faculties.validation.js";

const router = Router();

// Get all faculties
router.get("/", getFaculties);

// Get departments of a specific faculty
router.get(
  "/:id/departments",
  validate(facultyIdSchema, "params"),
  getFacultyDepartments
);

// Get one faculty with its departments
router.get(
  "/:id",
  validate(facultyIdSchema, "params"),
  getFaculty
);

export default router;
