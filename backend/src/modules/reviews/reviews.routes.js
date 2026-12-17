
import { Router } from "express";

import {
  getPendingRecords,
  getRecordForReview,
  approveRecord,
  rejectRecord,
  getReviewHistory,
} from "./reviews.controller.js";

import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";

import {
  reviewRecordIdSchema,
  approveRecordSchema,
  rejectRecordSchema,
} from "./reviews.validation.js";

const router = Router();

// All review routes require authentication and ADMIN role
router.use(authenticate, authorize("ADMIN"));

// Get all pending records
router.get("/pending", getPendingRecords);

// Get one record with details
router.get(
  "/:id",
  validate(reviewRecordIdSchema, "params"),
  getRecordForReview
);

// Approve a record
router.patch(
  "/:id/approve",
  validate(reviewRecordIdSchema, "params"),
  validate(approveRecordSchema),
  approveRecord
);

// Reject a record
router.patch(
  "/:id/reject",
  validate(reviewRecordIdSchema, "params"),
  validate(rejectRecordSchema),
  rejectRecord
);

// Get review history
router.get(
  "/:id/history",
  validate(reviewRecordIdSchema, "params"),
  getReviewHistory
);

export default router;
