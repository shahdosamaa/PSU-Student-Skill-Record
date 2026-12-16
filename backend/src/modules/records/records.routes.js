
import { Router } from "express";

import {
  getRecords,
  getRecord,
  createRecord,
  updateRecord,
  deleteRecord,
} from "./records.controller.js";

import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";

import {
  createRecordSchema,
  updateRecordSchema,
  recordIdSchema,
} from "./records.validation.js";

const router = Router();

// All record routes require authentication and STUDENT role
router.use(authenticate, authorize("STUDENT"));

// Get all records belonging to the logged-in student
router.get("/", getRecords);

// Get one record
router.get(
  "/:id",
  validate(recordIdSchema, "params"),
  getRecord
);

// Create a new record
router.post(
  "/",
  validate(createRecordSchema),
  createRecord
);

// Update an existing record
router.patch(
  "/:id",
  validate(recordIdSchema, "params"),
  validate(updateRecordSchema),
  updateRecord
);

// Delete a record
router.delete(
  "/:id",
  validate(recordIdSchema, "params"),
  deleteRecord
);

export default router;
